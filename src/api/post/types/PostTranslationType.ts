import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { PreferredLanguage } from "../../user/types/PreferredLanguageType";

export interface PostTranslationData {
  postId: number;
  languageCode: PreferredLanguage;
  translatedTitle: string;
  translatedContent: string;
}

export interface PostTranslationResponse extends ApiBaseResponseType<PostTranslationData> {}
