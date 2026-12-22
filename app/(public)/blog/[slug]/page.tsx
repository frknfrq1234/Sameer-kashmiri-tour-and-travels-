import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogPostBySlug, getEnabledBlogPosts } from '@/lib/queries';
import { BlogArticleView } from '@/components/site/blog-article-view';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getBlogPostBySlug(slug);
  if (!p) return { title: 'Article Not Found', robots: { index: false } };
  return {
    title: p.title,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.excerpt,
      url: `/blog/${p.slug}`,
      type: 'article',
      publishedTime: p.publishedDate,
      images: [{ url: p.coverImage, width: 1200, height: 750 }]
    }
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const others = getEnabledBlogPosts().filter((p) => p.id !== post.id).slice(0, 3);

  return <BlogArticleView initialPost={post} related={others} />;
}
