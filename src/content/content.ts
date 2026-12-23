import contentData from '../data/content.json';
import { navigationPaths } from './schema';
import type {
  Contact,
  Experience,
  Post,
  Profile,
  Project,
  SiteContent,
  SiteSettings,
} from './schema';

const siteSettingsData: SiteSettings = {
  ...contentData.siteSettings,
  navigation: contentData.siteSettings.navigation.flatMap(item => {
    const path = navigationPaths.find(candidate => candidate === item.path);
    return path === undefined ? [] : [{ label: item.label, path }];
  }),
  socials: contentData.siteSettings.socials.flatMap(item => {
    if (item.platform !== 'github' && item.platform !== 'linkedin') {
      return [];
    }
    return [{ platform: item.platform, label: item.label, url: item.url }];
  }),
};

export const content: SiteContent = {
  ...contentData,
  siteSettings: siteSettingsData,
};

export const siteSettings: SiteSettings = siteSettingsData;
export const profile: Profile = content.profile;
export const contact: Contact = content.contact;
export const projects: Project[] = content.projects;
export const experience: Experience[] = content.experience;
export const posts: Post[] = content.posts;
