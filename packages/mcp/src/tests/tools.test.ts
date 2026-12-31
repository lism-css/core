import { describe, it, expect } from 'vitest';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { registerGetOverview } from '../tools/get-overview.js';
import { registerGetTokens } from '../tools/get-tokens.js';
import { registerGetPropsSystem } from '../tools/get-props-system.js';
import { registerGetComponent } from '../tools/get-component.js';
import { registerGetGuide } from '../tools/get-guide.js';
import { registerSearchDocs } from '../tools/search-docs.js';
import { registerConvertCss } from '../tools/convert-css.js';
import { getGuideFilenames, loadMarkdown } from '../lib/load-markdown.js';

async function createTestClient() {
  const server = new McpServer({ name: 'test', version: '0.0.1' });
  registerGetOverview(server);
  registerGetTokens(server);
  registerGetPropsSystem(server);
  registerGetComponent(server);
  registerGetGuide(server);
  registerSearchDocs(server);
  registerConvertCss(server);

  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);

  const client = new Client({ name: 'test-client', version: '0.0.1' });
  await client.connect(clientTransport);

  return client;
}

function getText(result: Awaited<ReturnType<Client['callTool']>>): string {
  return (result.content as { type: string; text: string }[])[0].text;
}

describe('MCP Tools (integration)', () => {
  it('get_overview が基本ルール・ツール案内・Layer・BP を含む Markdown を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_overview', arguments: {} });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('# Lism CSS 実装ガイド');
    expect(text).toContain('`@lism-css/mcp`の更新');
    expect(text).toContain('## Looking up details with this MCP server');
    expect(text).toContain('## 必ず守るルール');
    expect(text).toContain('## 資料確認トリガー');
    expect(text).toContain('## 目的別実装ガイド');
    expect(text).toContain('## クラス単位の詳細リファレンス');
    expect(text).toContain('CSS Layer 構造');
    expect(text).toContain('ブレイクポイント');
  });

  it('get_overview にスキル専用の作業手順（実装フロー・判定記号・.lism/ 保存等）を含めない', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_overview', arguments: {} });

    const text = getText(result);
    expect(text).not.toContain('## 実装フロー');
    expect(text).not.toContain('## 判定記号');
    expect(text).not.toContain('## 実装前チェック項目');
    expect(text).not.toContain('## 実装前チェックの実行レベル');
    expect(text).not.toContain('## 提出前セルフチェック');
    expect(text).not.toContain('実行レベル');
    expect(text).not.toContain('.lism/');
    expect(text).not.toContain('references/authoring.md');
    expect(text).not.toContain('lism-cli skill');
  });

  it('get_props_system（引数なし）が property-class.md の Markdown を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_props_system', arguments: {} });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('Property Class');
    expect(text).toContain('Prop');
  });

  it('get_props_system で "-g:5" を渡すと gap に関する Markdown が返る', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_props_system', arguments: { prop: '-g:5' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('gap');
    expect(text).toContain('`g`');
  });

  it('get_props_system で "padding" を渡すと p prop に関する Markdown が返る', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_props_system', arguments: { prop: 'padding' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('padding');
    expect(text).toContain('`p`');
  });

  it('get_props_system で存在しないpropを検索すると代替提案付きの正常レスポンスを返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_props_system', arguments: { prop: 'nonexistent_prop_xyz' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    const data = JSON.parse(text);
    expect(data.message).toContain('No prop matches');
    expect(data.availableProps).toBeDefined();
  });

  // notFound（JSON）でも検索語は含まれるため、Markdown の見出しと節の中身で区別する
  it.each([
    { name: 'Accordion', heading: '## Accordion', body: '<Accordion.Root>' },
    { name: 'Lism', heading: '## コアコンポーネント: `<Lism>`', body: '```jsx\n<Lism ' },
  ])('get_component で $name を検索すると該当セクションの Markdown が返る', async ({ name, heading, body }) => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_component', arguments: { name } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text.startsWith(heading)).toBe(true);
    expect(text).toContain(body);
  });

  it('get_component で Flex を検索すると primitives/l--flex.md の Markdown が返る', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Flex' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('# l--flex / `<Flex>`');
    expect(text).toContain('https://lism-css.com/docs/primitives/l--flex.md');
    expect(text).toContain('## 関連プリミティブ');
  });

  it('get_component は "l--flex" / "<Flex>" / "flex" の表記揺れを同一視する', async () => {
    const client = await createTestClient();
    const variants = ['l--flex', '<Flex>', 'flex'];
    const texts: string[] = [];
    for (const name of variants) {
      const result = await client.callTool({ name: 'get_component', arguments: { name } });
      expect(result.isError).toBeFalsy();
      texts.push(getText(result));
    }
    expect(texts[0]).toBe(texts[1]);
    expect(texts[1]).toBe(texts[2]);
    expect(texts[0]).toContain('# l--flex / `<Flex>`');
  });

  it('get_component で Container (Trait Primitive) が trait-class/is--container.md を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Container' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('# is--container / `<Container>`');
    expect(text).toContain('https://lism-css.com/docs/trait-class/is--container.md');
  });

  it('get_component で Icon (Atomic Primitive) が primitives/a--icon.md を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'Icon' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('# a--icon / `<Icon>`');
    expect(text).toContain('https://lism-css.com/docs/primitives/a--icon.md');
  });

  it.each([
    { name: 'has--transition', filename: 'trait-class/has--transition.md', aliases: ['transition', 'HAS--TRANSITION'] },
    { name: 'has--gutter', filename: 'trait-class/has--gutter.md', aliases: [] },
    { name: 'has--snap', filename: 'trait-class/has--snap.md', aliases: [] },
    { name: 'has--mask', filename: 'trait-class/has--mask.md', aliases: [] },
  ])('get_component で $name は個別Trait資料を返す', async ({ name, filename, aliases }) => {
    const client = await createTestClient();
    const expected = loadMarkdown(filename);

    for (const query of [name, ...aliases]) {
      const result = await client.callTool({ name: 'get_component', arguments: { name: query } });
      expect(result.isError).toBeFalsy();
      expect(getText(result)).toBe(expected);
    }
  });

  it('get_component はクラス専用TraitをReactコンポーネント名として解決しない', async () => {
    const client = await createTestClient();

    for (const name of ['<Transition>', '<Gutter>']) {
      const result = await client.callTool({ name: 'get_component', arguments: { name } });
      expect(result.isError).toBeFalsy();
      expect(JSON.parse(getText(result)).message).toContain(`Component "${name}" not found`);
    }
  });

  it('get_component で存在しないコンポーネントを検索すると代替提案付きの正常レスポンスを返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_component', arguments: { name: 'NonExistentComponent999' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    const data = JSON.parse(text);
    expect(data.message).toContain('not found');
  });

  it('get_guide で responsive トピックがブレークポイント情報を含む Markdown を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_guide', arguments: { topic: 'responsive' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('sm');
    expect(text).toContain('md');
  });

  it('get_guide で property-class トピックが分冊（all-props / bd / hov / max-sz）を含む Markdown を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_guide', arguments: { topic: 'property-class' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    // 本体
    expect(text).toContain('Property Class');
    // all-props.md の全 Prop 表（本体には存在しない行）
    expect(text).toContain('`mt`');
    expect(text).toContain('margin-top');
    // bd.md / hov.md / max-sz.md
    expect(text).toContain('-bd-');
    expect(text).toContain('-hov:');
    expect(text).toContain('-max-sz:bleed');
  });

  it('get_guide で page-sections は構成例とスキル手順に依存しない確認事項を返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_guide', arguments: { topic: 'page-sections' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    expect(text).toContain('# ページ定番セクションの構成例');
    expect(text).toContain('## サイトヘッダー');
    expect(text).toContain('tokens.md');
    expect(text).not.toMatch(/SKILL\.md|C[0-8]|トークン差分表|\.lism\//);
  });

  it('get_guide の overview トピックは廃止済み（get_overview を使う）', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'get_guide', arguments: { topic: 'overview' } });
    expect(result.isError).toBeTruthy();
  });

  // トピックごとの内容確認と、GUIDE_TOPICS のファイル名 typo 検知を兼ねる
  it.each([
    { tool: 'get_tokens', topic: undefined, expected: ['デザイントークン'] },
    { tool: 'get_guide', topic: 'tokens', expected: ['デザイントークン'] },
    { tool: 'get_guide', topic: 'antipatterns', expected: ['アンチパターン', 'NG', 'OK'] },
    { tool: 'get_guide', topic: 'antipatterns-layout', expected: ['アンチパターン', 'レスポンシブ', 'NG', 'OK'] },
    { tool: 'get_guide', topic: 'trait-class', expected: ['Trait クラス', 'is--'] },
    { tool: 'get_guide', topic: 'naming', expected: ['命名規則'] },
    { tool: 'get_guide', topic: 'customize', expected: ['カスタマイズ'] },
  ])('$tool（$topic）が期待する文字列を含む Markdown を返す', async ({ tool, topic, expected }) => {
    const client = await createTestClient();
    const result = await client.callTool({ name: tool, arguments: topic ? { topic } : {} });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    for (const str of expected) {
      expect(text).toContain(str);
    }
  });

  it('search_docs が正常にデータを返す', async () => {
    const client = await createTestClient();
    const result = await client.callTool({ name: 'search_docs', arguments: { query: 'Box' } });
    expect(result.isError).toBeFalsy();

    const text = getText(result);
    const data = JSON.parse(text);
    expect(data.query).toBe('Box');
    expect(data.results).toBeDefined();
    expect(result.structuredContent).toBeDefined();
    expect((result.structuredContent as { query: string }).query).toBe('Box');
  });

  it('全ツールにreadOnlyHintアノテーションがある', async () => {
    const client = await createTestClient();
    const tools = await client.listTools();
    for (const tool of tools.tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
    }
  });
});

describe('load-markdown', () => {
  it('getGuideFilenames が primitives/ サブディレクトリ配下も再帰的に列挙する', () => {
    const filenames = getGuideFilenames();
    expect(filenames).toContain('SKILL.md');
    expect(filenames).toContain('primitives/l--flex.md');
    expect(filenames).toContain('trait-class/is--container.md');
    expect(filenames).toContain('primitives/a--icon.md');
  });
});
