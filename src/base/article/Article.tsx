// src/base/article/Article.tsx: content that stands on its own, such as a post or a project
import { dataIds, type BaseProps } from '../../core';

export type ArticleProps = React.ComponentProps<'article'> & BaseProps;

export const Article = ({ testId, trackingId, ...rest }: ArticleProps) => (
  <article {...dataIds({ testId, trackingId })} {...rest} />
);
