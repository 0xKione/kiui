// KiUI's own lint rules, loaded by oxlint.config.ts through `jsPlugins`
// Oxlint's JS plugin API matches ESLint's (create(context) + AST visitors)
// Node loads this file directly with type stripping: keep to erasable TS syntax and no local imports
import path from 'node:path';
import type { RuleTester } from 'oxlint/plugins-dev';

type Rule = Parameters<RuleTester['run']>[1];
type Context = Parameters<NonNullable<Rule['create']>>[0];

/** The few ESTree shapes these rules read. Oxlint does not export its AST types publicly */
type AstNode = { type: string; [key: string]: unknown };
type ReportNode = Parameters<Context['report']>[0] extends infer D ? (D extends { node: infer N } ? N : never) : never;

type Visitor = ReturnType<NonNullable<Rule['create']>>;
/** Visitors are written against the local AstNode shape; hand them to Oxlint as its own type */
const visitor = (handlers: Record<string, (node: AstNode) => void>) => handlers as unknown as Visitor;

const report = (context: Context, node: AstNode, messageId: string, data?: Record<string, string>) =>
  context.report({ node: node as unknown as ReportNode, messageId, data });

/* ------------------------------------------------------------------------------------------------
 * kiui/no-raw-tailwind-in-cva
 * Variant classes use semantic tokens only, so a brand override (theme level 1) reaches every
 * component. Inside cva(...) it flags palette colors (bg-blue-500, text-white) and arbitrary
 * values (bg-[#1a73e8], w-[13px], bg-(--x)). Variants such as [&>svg]: or data-[state=open]:
 * are fine: only the utility after the last top-level ':' is checked
 * ---------------------------------------------------------------------------------------------- */

const PALETTE_HUES =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const COLOR_UTILITIES =
  'bg|text|border(?:-[xytrblse])?|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|divide|placeholder|decoration|accent|caret|shadow|inset-shadow|drop-shadow|text-shadow';
const PALETTE_CLASS = new RegExp(
  `^!?-?(?:${COLOR_UTILITIES})-(?:(?:${PALETTE_HUES})-\\d{2,3}|white|black)(?:\\/\\d+)?!?$`,
);

/** The utility part of a class: everything after the last ':' that is not inside [...] or (...) */
export function utilityOf(cls: string): string {
  let depth = 0;
  let last = -1;
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === '[' || c === '(') {
      depth++;
    } else if (c === ']' || c === ')') {
      depth--;
    } else if (c === ':' && depth === 0) {
      last = i;
    }
  }
  return cls.slice(last + 1);
}

export function rawClassProblem(cls: string): 'palette' | 'arbitrary' | undefined {
  const utility = utilityOf(cls);
  if (/[[(]/.test(utility)) {
    return 'arbitrary';
  }
  if (PALETTE_CLASS.test(utility)) {
    return 'palette';
  }
  return undefined;
}

const noRawTailwindInCva: Rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Only semantic token classes inside cva() calls' },
    messages: {
      palette: "'{{cls}}' is a palette color. Use a semantic token (primary, muted, danger, …) inside cva().",
      arbitrary: "'{{cls}}' is an arbitrary value. Use a theme token inside cva().",
    },
    schema: [],
  },
  create(context) {
    const checkText = (node: AstNode, text: string) => {
      for (const cls of text.split(/\s+/).filter(Boolean)) {
        const problem = rawClassProblem(cls);
        if (problem) {
          report(context, node, problem, { cls });
        }
      }
    };
    const walk = (node: AstNode | null | undefined): void => {
      if (!node) {
        return;
      }
      switch (node.type) {
        case 'Literal':
          if (typeof node.value === 'string') {
            checkText(node, node.value);
          }
          return;
        case 'TemplateLiteral':
          for (const quasi of node.quasis as AstNode[]) {
            checkText(quasi, (quasi.value as { cooked: string }).cooked ?? '');
          }
          for (const expr of node.expressions as AstNode[]) {
            walk(expr);
          }
          return;
        case 'ObjectExpression':
          for (const prop of node.properties as AstNode[]) {
            if (prop.type === 'Property') {
              walk(prop.value as AstNode);
            }
          }
          return;
        case 'ArrayExpression':
          for (const el of node.elements as (AstNode | null)[]) {
            walk(el);
          }
          return;
        case 'ConditionalExpression':
          walk(node.consequent as AstNode);
          walk(node.alternate as AstNode);
          return;
        case 'LogicalExpression':
          walk(node.right as AstNode);
          return;
      }
    };
    return visitor({
      CallExpression(node: AstNode) {
        const callee = node.callee as AstNode;
        if (callee.type === 'Identifier' && callee.name === 'cva') {
          for (const arg of node.arguments as AstNode[]) {
            walk(arg);
          }
        }
      },
    });
  },
};

/* ------------------------------------------------------------------------------------------------
 * kiui/layer-boundaries
 * Dependencies only point down. Each src/ layer lists what it may import; anything else is an
 * error (default disallow). Test and story files are skipped
 * ---------------------------------------------------------------------------------------------- */

export const LAYER_ALLOWS: Record<string, readonly string[]> = {
  core: ['core'],
  base: ['core', 'base'],
  compositions: ['core', 'base', 'compositions'],
  forms: ['forms', 'base', 'compositions'],
  tracking: ['tracking', 'core'],
  theme: ['theme'],
};

const isTestOrStory = (rel: string) => /(^|\/)(__tests__|__stories__)\//.test(rel);

const srcParts = (relFromCwd: string) => {
  const parts = relFromCwd.split(path.sep).join('/').split('/');
  return parts[0] === 'src' ? parts : undefined;
};

/** Layer of a linted file: 'src/base/button/Button.tsx' -> 'base'; root files of src/ have none */
const layerOfFile = (relFromCwd: string) => {
  const parts = srcParts(relFromCwd);
  return parts && parts.length > 2 ? parts[1] : undefined;
};

/** Layer an import points at; the layer folder itself counts ('../tracking' -> 'tracking') */
const layerOfTarget = (relFromCwd: string) => {
  const parts = srcParts(relFromCwd);
  return parts && parts.length > 1 ? parts[1]!.replace(/\.[cm]?[jt]sx?$/, '') : undefined;
};

const layerBoundaries: Rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Enforce the src/ layer dependency rules' },
    messages: {
      forbidden: "'{{from}}' may not import from '{{to}}' (allowed: {{allowed}}).",
      unknownLayer: "'{{from}}' is not a known layer; add it to LAYER_ALLOWS in tooling/oxlint/kiui-plugin.ts.",
      outsideSrc: "'{{from}}' may not import '{{source}}' from outside src/.",
    },
    schema: [],
  },
  create(context) {
    const file = context.physicalFilename ?? context.filename;
    const rel = path.relative(context.cwd, file);
    const from = layerOfFile(rel);
    if (!from || isTestOrStory(rel)) {
      return {};
    }
    const allowed = LAYER_ALLOWS[from];

    const check = (node: AstNode, source: unknown) => {
      if (typeof source !== 'string' || !source.startsWith('.')) {
        return; // packages are not layers
      }
      if (!allowed) {
        return report(context, node, 'unknownLayer', { from });
      }
      const target = path.relative(context.cwd, path.resolve(path.dirname(file), source));
      const to = layerOfTarget(target);
      if (!to) {
        return report(context, node, 'outsideSrc', { from, source });
      }
      if (!allowed.includes(to)) {
        report(context, node, 'forbidden', { from, to, allowed: allowed.join(', ') });
      }
    };
    const sourceOf = (node: AstNode) => (node.source as AstNode | null)?.value;

    return visitor({
      ImportDeclaration: (node: AstNode) => check(node, sourceOf(node)),
      ExportAllDeclaration: (node: AstNode) => check(node, sourceOf(node)),
      ExportNamedDeclaration: (node: AstNode) => check(node, sourceOf(node)),
      ImportExpression: (node: AstNode) => check(node, sourceOf(node)),
    });
  },
};

/* ------------------------------------------------------------------------------------------------
 * kiui/barrel-reexport-only
 * Group entry points (src/<layer>/index.ts) and everything in src/forms/ only re-export:
 * `export * from` and `export { … } from`. Logic lives in component folders
 * ---------------------------------------------------------------------------------------------- */

export const isBarrel = (relFromCwd: string) => {
  const rel = relFromCwd.split(path.sep).join('/');
  return /^src\/[^/]+\/index\.tsx?$/.test(rel) || (/^src\/forms\//.test(rel) && !isTestOrStory(rel));
};

const barrelReexportOnly: Rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Group barrels only re-export' },
    messages: { notReexport: "Barrel files only re-export ('export * from' or 'export { … } from')." },
    schema: [],
  },
  create(context) {
    const rel = path.relative(context.cwd, context.physicalFilename ?? context.filename);
    if (!isBarrel(rel)) {
      return {};
    }
    return visitor({
      Program(node: AstNode) {
        for (const stmt of node.body as AstNode[]) {
          const isEmptyExport = // `export {};` placeholder until the group has members
            stmt.type === 'ExportNamedDeclaration' &&
            stmt.declaration == null &&
            (stmt.specifiers as unknown[]).length === 0;
          const ok =
            stmt.type === 'ExportAllDeclaration' ||
            (stmt.type === 'ExportNamedDeclaration' && stmt.source != null) ||
            isEmptyExport;
          if (!ok) {
            report(context, stmt, 'notReexport');
          }
        }
      },
    });
  },
};

export const rules = {
  'no-raw-tailwind-in-cva': noRawTailwindInCva,
  'layer-boundaries': layerBoundaries,
  'barrel-reexport-only': barrelReexportOnly,
};

export default {
  meta: { name: 'kiui' },
  rules,
};
