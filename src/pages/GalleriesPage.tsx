import React from 'react';
import {
  Youtube,
  Instagram,
  Facebook,
  ExternalLink,
  Play,
  Images,
  Sparkles,
} from 'lucide-react';
import {useCatalog} from '../context/CatalogContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

function getYoutubeEmbed(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname.includes('/shorts/')) {
        const id = url.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const v = url.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export const GalleriesPage: React.FC = () => {
  const {galleries, resolveMediaUrl} = useCatalog();
  const {settings} = useSiteConfig();
  const {lang, t} = useLanguage();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="border-b border-[#FACC15]/45 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
          {settings.brandName} · {t('गॅलरी व सोशल मीडिया', 'Galleries & Social Showcase')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">
          {t('फोटो, व्हिडिओ गॅलरी व सोशल चॅनेल्स', 'Boutique Galleries & Video Reels')}
        </h1>
        <p className="mt-1 text-xs text-[#FEF9C3] sm:text-sm">
          {t(
            'बुटीकचे मूळ फोटो अल्बम, नवीन कलेक्शनचे व्हिडिओ, YouTube, Instagram Reels आणि Facebook व्हिडिओ येथे पहा.',
            'Browse authentic boutique photo galleries, new collection videos, YouTube links, Instagram Reels, and Facebook videos.',
          )}
        </p>
      </div>

      {/* Separate Photo & Video Galleries */}
      <section>
        <div className="flex items-center gap-2">
          <Images className="h-5 w-5 text-[#FDE047]" />
          <h2 className="font-display text-2xl font-bold text-[#FDE047]">
            {t('विशेष फोटो व कलेक्शन गॅलरी', 'Separate Photo & Video Galleries')}
          </h2>
        </div>

        {galleries.length === 0 ? (
          <div className="mt-5 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-10 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-[#991B1B]" />
            <p className="mt-2 text-sm font-bold text-[#0B0B0D]">
              {t('गॅलरी अद्याप तयार केलेली नाही', 'No Galleries Published Yet')}
            </p>
            <p className="mt-1 text-xs text-[#4A3B2C]">
              {t(
                'अ‍ॅडमिन डॅशबोर्डमधून नवीन फोटो/व्हिडिओ गॅलरी व कलेक्शन व्हिडिओ जोडा.',
                'Admin can create separate photo galleries and new collection video showcases from the Admin Dashboard.',
              )}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-8">
            {galleries.map((gal) => (
              <article
                key={gal.id}
                className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E0D5] pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
                      {gal.galleryType === 'video'
                        ? t('व्हिडिओ गॅलरी', 'Video Gallery')
                        : gal.galleryType === 'collection'
                        ? t('नवीन कलेक्शन', 'New Collection Showcase')
                        : t('फोटो गॅलरी', 'Photo Gallery')}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#0B0B0D]">
                      {lang === 'mr' ? gal.titleMr : gal.titleEn || gal.titleMr}
                    </h3>
                  </div>
                </div>

                {gal.description && (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#5E584D] sm:text-sm">
                    {gal.description}
                  </p>
                )}

                {gal.mediaRefs.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {gal.mediaRefs.map((ref, idx) => {
                      const src = resolveMediaUrl(ref);
                      if (!src) return null;
                      const isVid = src.startsWith('data:video') || /\.(mp4|webm|mov)/i.test(src);
                      return (
                        <div
                          key={`${gal.id}-${idx}`}
                          className="aspect-square overflow-hidden rounded-lg border border-[#E5E0D5] bg-[#141418]"
                        >
                          {isVid ? (
                            <video src={src} controls playsInline className="h-full w-full object-cover" />
                          ) : (
                            <img
                              src={src}
                              alt={gal.titleMr}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {gal.videoLinks.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {gal.videoLinks.map((link, idx) => {
                      const embed = getYoutubeEmbed(link);
                      if (embed) {
                        return (
                          <div key={`${link}-${idx}`} className="aspect-video overflow-hidden rounded-lg border border-[#E5E0D5] bg-[#0B0B0D]">
                            <iframe
                              src={embed}
                              title={`${gal.titleMr} Video ${idx + 1}`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="h-full w-full"
                            />
                          </div>
                        );
                      }
                      return (
                        <a
                          key={`${link}-${idx}`}
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-4 py-3 text-xs font-semibold text-[#0B0B0D] hover:border-[#C8A24B]"
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            <Play className="h-4 w-4 shrink-0 text-[#C8A24B]" />
                            <span className="truncate">{link}</span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#9A7828]" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Dedicated Social Media Sections: YouTube, Instagram, Facebook */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* YouTube */}
        <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5">
          <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-3">
            <div className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-[#991B1B]" />
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">YouTube</h3>
            </div>
            {settings.social.youtubeChannelUrl && (
              <a
                href={settings.social.youtubeChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] hover:underline"
              >
                <span>{t('चॅनेल उघडा', 'Open')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {settings.social.youtubeVideos.length === 0 ? (
              <p className="text-xs text-[#5E584D]">
                {t('YouTube व्हिडिओ लिंक्स अ‍ॅडमिनद्वारे जोडल्या जातील.', 'YouTube video links appear here once added by Admin.')}
              </p>
            ) : (
              settings.social.youtubeVideos.map((link, idx) => {
                const embed = getYoutubeEmbed(link);
                return embed ? (
                  <div key={`${link}-${idx}`} className="aspect-video overflow-hidden rounded-lg bg-[#0B0B0D]">
                    <iframe
                      src={embed}
                      title={`YouTube ${idx + 1}`}
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                ) : (
                  <a
                    key={`${link}-${idx}`}
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs text-[#0B0B0D] hover:border-[#991B1B]"
                  >
                    <span className="truncate">{link}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#991B1B]" />
                  </a>
                );
              })
            )}
          </div>
        </div>

        {/* Instagram */}
        <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5">
          <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-3">
            <div className="flex items-center gap-2">
              <Instagram className="h-5 w-5 text-[#991B1B]" />
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">Instagram Reels</h3>
            </div>
            {settings.social.instagramUrl && (
              <a
                href={settings.social.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] hover:underline"
              >
                <span>{t('प्रोफाइल उघडा', 'Open')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="mt-4 space-y-2.5">
            {settings.social.instagramReels.length === 0 ? (
              <p className="text-xs text-[#5E584D]">
                {t('Instagram Reels लिंक्स अ‍ॅडमिनद्वारे जोडल्या जातील.', 'Instagram Reel links appear here once added by Admin.')}
              </p>
            ) : (
              settings.social.instagramReels.map((link, idx) => (
                <a
                  key={`${link}-${idx}`}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-md border border-[#E5E0D5] bg-white px-3 py-2.5 text-xs font-medium text-[#0B0B0D] hover:border-[#991B1B]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Play className="h-3.5 w-3.5 shrink-0 text-[#991B1B]" />
                    <span className="truncate">Instagram Reel #{idx + 1}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#991B1B]" />
                </a>
              ))
            )}
          </div>
        </div>

        {/* Facebook */}
        <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5">
          <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-3">
            <div className="flex items-center gap-2">
              <Facebook className="h-5 w-5 text-[#991B1B]" />
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">Facebook Videos</h3>
            </div>
            {settings.social.facebookUrl && (
              <a
                href={settings.social.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] hover:underline"
              >
                <span>{t('पेज उघडा', 'Open')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="mt-4 space-y-2.5">
            {settings.social.facebookVideos.length === 0 ? (
              <p className="text-xs text-[#5E584D]">
                {t('Facebook व्हिडिओ लिंक्स अ‍ॅडमिनद्वारे जोडल्या जातील.', 'Facebook video links appear here once added by Admin.')}
              </p>
            ) : (
              settings.social.facebookVideos.map((link, idx) => (
                <a
                  key={`${link}-${idx}`}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-2.5 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Play className="h-3.5 w-3.5 shrink-0 text-[#C8A24B]" />
                    <span className="truncate">Facebook Video #{idx + 1}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#9A7828]" />
                </a>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
