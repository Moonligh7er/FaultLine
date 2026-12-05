/**
 * Automated accessibility check on rendered components (React Native Testing
 * Library): everything pressable has a button/link role and a name a screen
 * reader can announce, and every text field has a label. Full screens need
 * navigation and native mocks, so they rely on the eslint-plugin-react-native-a11y
 * lint step (npm run lint) instead.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { TextInput, TouchableOpacity, View } from 'react-native';
import ReportCard from '../ReportCard';
import BetaBadge from '../BetaBadge';
import ContentReportButton, { ContentReportModal } from '../ContentReportModal';
import { CorridorReportSection } from '../report-flow/CorridorReportSection';
import { DigitalReportSection } from '../report-flow/DigitalReportSection';
import { CommercialPropertySection } from '../report-flow/CommercialPropertySection';
import { InsiderReportSection } from '../report-flow/InsiderReportSection';
import { makeReport, makeDigitalContext, makeInsiderContext } from '../../services/__tests__/fixtures';

// Icons are decorative glyphs; the font loader isn't available under Jest.
jest.mock('../Icon', () => ({ __esModule: true, default: () => null }));

const noop = () => {};

type Node = { type: unknown; props: Record<string, unknown>; children: (Node | string)[] };

function textOf(n: Node | string): string {
  if (typeof n === 'string') return n;
  return n.children.map(textOf).join('');
}

async function violations(el: React.ReactElement): Promise<string[]> {
  const tree = (await render(el)).toJSON() as Node | Node[] | null;
  const out: string[] = [];
  const walk = (n: Node | string, path: string) => {
    if (typeof n === 'string') return;
    const p = n.props ?? {};
    const name = String((p.accessibilityLabel ?? p['aria-label'] ?? textOf(n)) || '').trim();
    const where = `${path}/${String(n.type)}`;
    const pressable = typeof p.onClick === 'function' || typeof p.onPress === 'function' || p.accessible === true && p.onStartShouldSetResponder;
    if (pressable && p.accessibilityElementsHidden !== true) {
      const role = p.accessibilityRole ?? p.role;
      if (!role) out.push(`${where}: pressable without a role`);
      if (!name) out.push(`${where}: pressable without a name`);
    }
    if (String(n.type) === 'TextInput' && !String(p.accessibilityLabel ?? p['aria-label'] ?? '').trim()) {
      out.push(`${where}: text field without accessibilityLabel (placeholder ${String(p.placeholder ?? '')})`);
    }
    n.children?.forEach((c) => walk(c, where));
  };
  (Array.isArray(tree) ? tree : tree ? [tree] : []).forEach((t) => walk(t, ''));
  return out;
}

const cases: [string, React.ReactElement][] = [
  ['ReportCard', <ReportCard report={makeReport()} onPress={noop} />],
  ['BetaBadge', <BetaBadge />],
  ['ContentReportButton', <ContentReportButton reportId="r1" />],
  ['ContentReportModal', <ContentReportModal reportId="r1" visible onClose={noop} />],
  ['CorridorReportSection', <CorridorReportSection value={{}} onChange={noop} onPickStart={noop} onPickEnd={noop} />],
  ['DigitalReportSection', <DigitalReportSection value={makeDigitalContext()} onChange={noop} />],
  ['CommercialPropertySection', <CommercialPropertySection value={{}} onChange={noop} />],
  ['InsiderReportSection', <InsiderReportSection value={makeInsiderContext()} onChange={noop} />],
];

describe('accessibility', () => {
  it.each(cases)('%s has no accessibility violations', async (_name, el) => {
    expect(await violations(el)).toEqual([]);
  });

  it('catches an unnamed button and an unlabelled field (self-check)', async () => {
    const found = await violations(
      <View>
        <TouchableOpacity onPress={noop} />
        <TextInput placeholder="x" />
      </View>,
    );
    expect(found.some((v) => v.includes('pressable without a role'))).toBe(true);
    expect(found.some((v) => v.includes('pressable without a name'))).toBe(true);
    expect(found.some((v) => v.includes('text field without accessibilityLabel'))).toBe(true);
  });
});
