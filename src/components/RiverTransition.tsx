import { useState, type FormEvent } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { assetUrl } from '../lib/publicUrl';

interface RiverTransitionProps {
  onBack: () => void;
  onEnterGarden: (email: string) => void;
}

export function RiverTransition({ onBack, onEnterGarden }: RiverTransitionProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('请输入有效的电子邮箱地址。');
      return;
    }
    setError('');
    onEnterGarden(cleaned);
  }

  return (
    <section className="scene-enter relative min-h-screen w-full overflow-hidden bg-[#C7DEE8]">
      <img
        src={assetUrl('/src/assets/images/river_shimmer_bg_1797935629899.jpg')}
        alt="梦幻蓝粉水波河流"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#E8F2F6]/32 via-transparent to-[#FAF6EE]/48" />

      <div className="relative z-10 flex items-center justify-between px-6 py-6 md:px-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/75 bg-[#FFFDF8]/78 px-4 py-1.5 text-xs font-medium text-[#3C3732] shadow-sm backdrop-blur-md transition hover:bg-[#FFFDF8] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>回到封面</span>
        </button>
      </div>

      <div className="relative z-10 flex min-h-[calc(100vh-100px)] items-end justify-center px-4 pb-8 md:items-center md:pb-14">
        <div className="paper-card grid w-full max-w-3xl overflow-hidden rounded-[28px] md:grid-cols-[0.95fr_1.05fr]">
          <div className="relative hidden bg-[#FAF6EE] md:block">
            <img
              src={assetUrl('/src/assets/images/oil_care_envelope_1797936214140.jpg')}
              alt="油画风花朵蜡封信封与熟睡小猫"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="paper-texture p-7 text-[#3C3732] md:p-9">
            <p className="font-latin text-sm italic text-[#6D7D63]">
              a letter from the riverbank
            </p>
            <h2 className="font-diary mt-1.5 text-2xl font-semibold text-[#3C3732]">
              推开属于你的空白花园
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#6D645B]">
              这里没有预设的多余记录，每一片树叶、每一朵花和每一张拍立得，都留给你亲手种下。
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <div>
                <label htmlFor="entry-email" className="block text-xs font-medium text-[#5A5149]">
                  我的邮箱名称
                </label>
                <input
                  id="entry-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#3C3732] placeholder-[#9B9186] focus:border-[#8DA47E] focus:outline-none"
                />
                {error && <p className="mt-1.5 text-xs text-[#B5654D]">{error}</p>}
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-full bg-[#8DA47E] px-5 py-3 text-sm font-semibold text-[#FFFDF9] shadow-sm transition hover:bg-[#7A926B]"
              >
                进入我的花园
              </button>
            </form>

            <div className="my-4 flex items-center gap-3 text-xs text-[#8C8277]">
              <span className="h-px flex-1 bg-[#E6DDD0]" />
              <span>或者</span>
              <span className="h-px flex-1 bg-[#E6DDD0]" />
            </div>

            <button
              type="button"
              onClick={() => onEnterGarden('my-garden@qiyi.app')}
              className="min-h-[44px] w-full rounded-full border border-[#E2B9C7] bg-[#FCEEF2] px-5 py-2.5 text-sm font-medium text-[#704A59] transition hover:bg-[#F8E2E9]"
            >
              直接进入开始记录
            </button>

            <div className="mt-5 flex items-start gap-2.5 border-t border-[#E6DDD0] pt-4 text-xs leading-5 text-[#766D64]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6D8661]" />
              <p>
                栖忆为私密记录空间，不提供医疗诊断。语音转写完即刻销毁原始音频，照片自动移除 EXIF/GPS。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
