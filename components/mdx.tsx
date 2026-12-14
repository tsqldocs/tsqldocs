import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { SqlRunner } from './sql-runner';
import CodeBlock from './code-block';
import { Parameters, Param, Related, TryPlayground, HitThisError } from './doc-widgets';
import { QueryDoctor } from './query-doctor';
import { Exercise } from './exercise';
import { AnnotatedCode, Badge, AnnotationList, Annotation } from './annotated-example';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    pre: CodeBlock,
    SqlRunner,
    QueryDoctor,
    Exercise,
    Parameters,
    Param,
    Related,
    TryPlayground,
    HitThisError,
    AnnotatedCode,
    Badge,
    AnnotationList,
    Annotation,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
