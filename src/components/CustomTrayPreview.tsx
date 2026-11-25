import type { MealBuilderOption } from '@/types/domain';

interface CustomTrayPreviewProps {
  selectedOptions: MealBuilderOption[];
}

export function CustomTrayPreview({ selectedOptions }: CustomTrayPreviewProps) {
  const base = selectedOptions.find((o) => o.slot === 'base');
  const proteins = selectedOptions.filter((o) => o.slot === 'protein');
  const veggies = selectedOptions.filter((o) => o.slot === 'veggie');
  const sides = selectedOptions.filter((o) => o.slot === 'side');
  const sambal = selectedOptions.find((o) => o.slot === 'sambal');

  const solidSides = sides.filter(
    (s) => s.id === 'side-tempe-panggang' || s.id === 'side-tahu-kukus'
  );
  const soupSides = sides.filter(
    (s) => s.id === 'side-sayur-asem' || s.id === 'side-sop-bening'
  );

  // Veggie positions on the LEFT side of the center base (overlapping allowed)
  const veggiePos =
    veggies.length === 1
      ? ['left-[14%] top-1/2 -translate-y-1/2 w-[34%]']
      : veggies.length === 2
        ? [
            'left-[15%] top-[24%] w-[32%]',
            'left-[15%] bottom-[22%] w-[32%]',
          ]
        : [
            'left-[16%] top-[18%] w-[29%]',
            'left-[11%] top-1/2 -translate-y-1/2 w-[31%] z-[5]',
            'left-[16%] bottom-[16%] w-[29%]',
          ];

  // Protein positions on the RIGHT side of the center base (overlapping allowed)
  const proteinPos =
    proteins.length === 1
      ? ['right-[13%] top-1/2 -translate-y-1/2 w-[36%]']
      : [
          'right-[14%] top-[22%] w-[33%]',
          'right-[14%] bottom-[20%] w-[33%] z-[22]',
        ];

  return (
    <div className="rounded-2xl border border-brand-ink/10 bg-brand-cream/70 p-3">
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-accent">
          Live Tray Preview
        </span>
        <span className="text-[11px] font-medium text-neutral-500">
          {selectedOptions.length} item{selectedOptions.length === 1 ? '' : 's'} plated
        </span>
      </div>

      {/* Layered PNG Tray Stage */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border-2 border-[#DDD6C7] bg-[#EFECE2]">
        {/* 1. Sambal / Dressing directly to the LEFT of the base plate */}
        <div className="absolute top-1/2 left-[3%] aspect-square w-[16%] -translate-y-1/2">
          {sambal ? (
            <img
              src={sambal.imageUrl}
              alt={sambal.name}
              className="h-full w-full object-contain drop-shadow-sm transition-transform duration-200"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-[#C7BFB0] bg-[#FAF8F4]/70 text-[9px] font-bold text-[#9C9588]">
              Sambal
            </div>
          )}
        </div>

        {/* 2. Main Center Plate (Veggies Left · Base Center · Protein Right) */}
        <div className="absolute top-1/2 left-[47%] aspect-square w-[48%] -translate-x-1/2 -translate-y-1/2">
          <img
            src="/images/builder/plate-main.png"
            alt="Main ceramic plate"
            className="h-full w-full object-contain"
          />

          {/* Fresh Vegetables — LEFT side of base */}
          {veggies.length === 0 ? (
            <span className="pointer-events-none absolute top-1/2 left-[19%] -translate-y-1/2 text-[9px] font-semibold text-[#B3AC9F]">
              Veggies
            </span>
          ) : (
            veggies.map((veg, idx) => (
              <img
                key={veg.id}
                src={veg.imageUrl}
                alt={veg.name}
                className={`pointer-events-none absolute aspect-square object-contain drop-shadow-xs transition-all duration-200 ${veggiePos[idx]}`}
              />
            ))
          )}

          {/* Base — VERY MIDDLE of the plate */}
          {base ? (
            <img
              src={base.imageUrl}
              alt={base.name}
              className="pointer-events-none absolute top-1/2 left-1/2 z-10 aspect-square w-[36%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-sm transition-all duration-200"
            />
          ) : (
            <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-dashed border-[#C7BFB0] text-[9px] font-bold text-[#9C9588]">
              Base
            </div>
          )}

          {/* Lean Protein — RIGHT side of base */}
          {proteins.length === 0 ? (
            <span className="pointer-events-none absolute top-1/2 right-[18%] -translate-y-1/2 text-[9px] font-semibold text-[#B3AC9F]">
              Protein
            </span>
          ) : (
            proteins.map((prot, idx) => (
              <img
                key={prot.id}
                src={prot.imageUrl}
                alt={prot.name}
                className={`pointer-events-none absolute z-20 aspect-square object-contain drop-shadow-sm transition-all duration-200 ${proteinPos[idx]}`}
              />
            ))
          )}
        </div>

        {/* 3. Healthy Sides & Soups — RIGHT side of the base plate */}
        {sides.length === 0 && (
          <div className="absolute top-1/2 right-[3.5%] flex aspect-square w-[21%] -translate-y-1/2 flex-col items-center justify-center rounded-full border border-dashed border-[#C7BFB0] bg-[#FAF8F4]/70 text-center text-[8.5px] leading-tight font-bold text-[#9C9588]">
            <span>Side Plate</span>
            <span className="font-normal">or Soup</span>
          </div>
        )}

        {/* Only solid side(s) (Tempe / Tahu) -> separate plate */}
        {solidSides.length > 0 && soupSides.length === 0 && (
          <div className="absolute top-1/2 right-[3%] aspect-square w-[22%] -translate-y-1/2">
            <img
              src="/images/builder/plate-side.png"
              alt="Side dish plate"
              className="h-full w-full object-contain"
            />
            {solidSides.map((s, idx) => (
              <img
                key={s.id}
                src={s.imageUrl}
                alt={s.name}
                className={`pointer-events-none absolute left-1/2 aspect-square -translate-x-1/2 object-contain drop-shadow-xs ${
                  solidSides.length === 1
                    ? 'top-1/2 w-[66%] -translate-y-1/2'
                    : idx === 0
                      ? 'top-[14%] w-[52%]'
                      : 'bottom-[12%] z-10 w-[52%]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Only 1 soup -> soup bowl */}
        {soupSides.length === 1 && solidSides.length === 0 && (
          <div className="absolute top-1/2 right-[3%] aspect-square w-[23%] -translate-y-1/2">
            <img
              src={soupSides[0].imageUrl}
              alt={soupSides[0].name}
              className="h-full w-full object-contain drop-shadow-sm"
            />
          </div>
        )}

        {/* 2 soups -> stacked bowls */}
        {soupSides.length === 2 && solidSides.length === 0 && (
          <>
            <div className="absolute top-[7%] right-[4.5%] aspect-square w-[19%]">
              <img
                src={soupSides[0].imageUrl}
                alt={soupSides[0].name}
                className="h-full w-full object-contain drop-shadow-sm"
              />
            </div>
            <div className="absolute right-[4.5%] bottom-[7%] aspect-square w-[19%]">
              <img
                src={soupSides[1].imageUrl}
                alt={soupSides[1].name}
                className="h-full w-full object-contain drop-shadow-sm"
              />
            </div>
          </>
        )}

        {/* Both solid side (tempe/tahu on plate) AND soup (bowl) */}
        {solidSides.length > 0 && soupSides.length > 0 && (
          <>
            <div className="absolute top-[6%] right-[4.5%] aspect-square w-[19%]">
              <img
                src="/images/builder/plate-side.png"
                alt="Side dish plate"
                className="h-full w-full object-contain"
              />
              {solidSides.map((s) => (
                <img
                  key={s.id}
                  src={s.imageUrl}
                  alt={s.name}
                  className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-xs"
                />
              ))}
            </div>
            <div className="absolute right-[4.5%] bottom-[6%] aspect-square w-[20%]">
              <img
                src={soupSides[0].imageUrl}
                alt={soupSides[0].name}
                className="h-full w-full object-contain drop-shadow-sm"
              />
            </div>
          </>
        )}
      </div>

      {/* Compact spatial legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-semibold text-neutral-600">
        <span>Left: Sambal &amp; Veggies</span>
        <span>•</span>
        <span>Center: Base</span>
        <span>•</span>
        <span>
          Right: Protein &amp; {soupSides.length > 0 ? 'Soup Bowl' : 'Side Plate'}
        </span>
      </div>
    </div>
  );
}
