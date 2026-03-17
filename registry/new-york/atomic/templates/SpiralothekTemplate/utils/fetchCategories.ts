import { graph } from '@/app/providers'
import { DriveItem, NullableOption } from '@microsoft/microsoft-graph-types'
import { extractVideoData } from '@/utilities/sharepointVideoHelper'
import type { VideoCategory } from '../types'

// ============================================
// SharePoint Configuration
// ============================================

const siteId = '5f906e22-b2c7-47e2-ad79-0c574a4a9244'
const webId = '7bb217ad-a321-44ab-9fd2-d59a61dad6f9'
const driveId = 'b!Im6QX8ey4keteQxXSkqSRK0Xsnsho6tEn9LVmmHa1vnmP620TELtSJP7CeKr93Wi'
const folderId = '01B6ULURKTJOWRFETFEZH3IG64LYEN4Y2O'

// ============================================
// Helper Functions
// ============================================

/**
 * Fetch subcategories and their videos
 */
async function getSubCategories(
  subCategoryIds: { id?: string; name?: NullableOption<string> }[]
): Promise<VideoCategory[]> {
  return await Promise.all(
    subCategoryIds.map(async (category) => {
      const videosResponse = await graph.get(
        `/sites/${siteId},${webId}/drives/${driveId}/items/${category.id}/children`
      )
      const videos: DriveItem[] = videosResponse.data.value
      const files = videos.filter((video) => !video.folder)
      const videosData = await Promise.all(files.map(extractVideoData))
      const videoCount = videosData.length.toString()
      return { category: category.name ?? 'Uncategorised', videos: videosData, videoCount: videoCount }
    })
  )
}

/**
 * Fetch categories with their videos and subcategories
 */
async function getCategories(categories: DriveItem[]): Promise<VideoCategory[]> {
  const categoryIds = categories.map((cat) => ({ id: cat.id, name: cat.name, videoCount: cat.folder?.childCount }))

  return await Promise.all(
    categoryIds.map(async (category) => {
      const videosResponse = await graph.get(
        `/sites/${siteId},${webId}/drives/${driveId}/items/${category.id}/children`
      )
      const videos: DriveItem[] = videosResponse.data.value
      const subFolders = videos.filter((video) => video.folder)
      let subCategories: VideoCategory[] | undefined

      if (subFolders.length > 0) {
        const subCategoryIds = subFolders.map((cat) => ({ id: cat.id, name: cat.name }))
        subCategories = await getSubCategories(subCategoryIds)
      }
      const files = videos.filter((video) => !video.folder)
      const videosData = await Promise.all(files.map(extractVideoData))
      const videoCount =
        subCategories
          ?.map((sub) => parseInt(sub.videoCount))
          .reduce((acc, curr) => acc + curr, 0)
          .toString() ?? videosData.length.toString()
      return {
        category: category.name ?? 'Uncategorised',
        videos: videosData,
        subCategories,
        videoCount: videoCount
      }
    })
  )
}

// ============================================
// Main Export
// ============================================

/**
 * Fetch Spiralothek categories from SharePoint
 *
 * Fetches the folder structure from SharePoint and extracts
 * video/document metadata for each item.
 *
 * @returns Array of VideoCategory with nested videos and subcategories
 */
export async function fetchSpiralothekCategories(): Promise<VideoCategory[]> {
  const responseCategories = await graph.get(`/sites/${siteId},${webId}/drives/${driveId}/items/${folderId}/children`)
  const categories: DriveItem[] = responseCategories.data.value
  return await getCategories(categories)
}
