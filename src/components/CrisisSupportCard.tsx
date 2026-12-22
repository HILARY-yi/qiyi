import { PhoneCall } from 'lucide-react';

interface CrisisSupportCardProps {
  visible: boolean;
  compact?: boolean;
}

export function CrisisSupportCard({ visible, compact = false }: CrisisSupportCardProps) {
  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="温柔陪伴与紧急支持"
      className={`rounded-3xl border border-[#E2BDAF] bg-[#FFF8F4] text-[#433934] shadow-sm ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <p className="font-diary text-lg font-semibold text-[#6F4639]">
        此刻你不必一个人扛着
      </p>
      <p className="mt-2 text-sm leading-7 text-[#5A4B44]">
        小栖察觉到这段话里带着很沉的痛苦。栖忆只是一座记录心情的小花园，不能替代专业支持；如果你此刻感到快撑不住了，请马上联系身边信任的人，或拨打下面一直都在的电话：
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <a
          href="tel:12356"
          className="flex min-h-[56px] flex-col items-center justify-center rounded-2xl bg-[#8DA47E] px-4 py-3 text-center text-[#FFFDF9] transition hover:bg-[#7A926B]"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-[#FFFDF9]/90">
            <PhoneCall className="h-3 w-3" />
            全国统一心理援助热线
          </span>
          <span className="mt-0.5 font-mono text-xl font-semibold tabular-nums tracking-wider">
            12356
          </span>
        </a>
        <a
          href="tel:120"
          className="flex min-h-[56px] flex-col items-center justify-center rounded-2xl bg-[#F5ECE2] px-4 py-3 text-center text-[#433934] transition hover:bg-[#ECE0D2]"
        >
          <span className="text-xs text-[#706359]">医疗急救支持</span>
          <span className="mt-0.5 font-mono text-xl font-semibold tabular-nums tracking-wider">
            120
          </span>
        </a>
        <a
          href="tel:110"
          className="flex min-h-[56px] flex-col items-center justify-center rounded-2xl bg-[#F5ECE2] px-4 py-3 text-center text-[#433934] transition hover:bg-[#ECE0D2]"
        >
          <span className="text-xs text-[#706359]">紧急报警求助</span>
          <span className="mt-0.5 font-mono text-xl font-semibold tabular-nums tracking-wider">
            110
          </span>
        </a>
      </div>
    </aside>
  );
}
