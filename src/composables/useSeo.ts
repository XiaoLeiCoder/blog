import { useHead } from '@vueuse/head'
import { computed } from 'vue'

interface SeoOptions {
  title?: string
  description?: string
  keywords?: string
  image?: string
  url?: string
  type?: string
  author?: string
}

/**
 * SEO Meta 标签管理
 */
export function useSeo(options: SeoOptions = {}) {
  const siteTitle = '我的博客'
  const siteDomain = 'https://myblog.com'
  const defaultDescription = '一个记录技术与生活的个人博客'
  const defaultKeywords = '博客,技术,编程,前端,Vue'
  const defaultImage = `${siteDomain}/og-image.jpg`

  const pageTitle = computed(() => {
    return options.title ? `${options.title} - ${siteTitle}` : siteTitle
  })

  const description = computed(() => options.description || defaultDescription)
  const keywords = computed(() => options.keywords || defaultKeywords)
  const image = computed(() => options.image || defaultImage)
  const url = computed(() => options.url || siteDomain)
  const type = computed(() => options.type || 'website')
  const author = computed(() => options.author || siteTitle)

  useHead({
    title: pageTitle,
    meta: [
      // 基础 Meta 标签
      {
        name: 'description',
        content: description,
      },
      {
        name: 'keywords',
        content: keywords,
      },
      {
        name: 'author',
        content: author,
      },
      
      // Open Graph 标签 (Facebook, LinkedIn 等)
      {
        property: 'og:title',
        content: pageTitle,
      },
      {
        property: 'og:description',
        content: description,
      },
      {
        property: 'og:image',
        content: image,
      },
      {
        property: 'og:url',
        content: url,
      },
      {
        property: 'og:type',
        content: type,
      },
      {
        property: 'og:site_name',
        content: siteTitle,
      },
      
      // Twitter Card 标签
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
      {
        name: 'twitter:title',
        content: pageTitle,
      },
      {
        name: 'twitter:description',
        content: description,
      },
      {
        name: 'twitter:image',
        content: image,
      },
    ],
  })

  return {
    pageTitle,
    description,
    keywords,
    image,
    url,
  }
}
