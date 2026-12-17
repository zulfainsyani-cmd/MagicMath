interface MatrixBracketProps {
  data: (string | number)[][];
  label?: string;
  rowLabels?: string[];
  colLabels?: string[];
  highlightRow?: number | null;
  highlightCol?: number | null;
  softHighlightRow?: number | null;
  softHighlightCol?: number | null;
  highlightCell?: { row: number; col: number } | null;
  focusCell?: { row: number; col: number } | null;
  highlightColor?: 'emerald' | 'blue';
  cellColorMode?: 'default' | 'blue' | 'orange' | 'emerald';
  onCellClick?: (row: number, col: number) => void;
  compact?: boolean;
  size?: 'default' | 'compact' | 'visual44';
}

export function MatrixBracket({
  data,
  label,
  rowLabels,
  colLabels,
  highlightRow = null,
  highlightCol = null,
  softHighlightRow = null,
  softHighlightCol = null,
  highlightCell = null,
  focusCell = null,
  highlightColor = 'emerald',
  cellColorMode = 'default',
  onCellClick,
  compact = false,
  size,
}: MatrixBracketProps) {
  const resolvedSize = size ?? (compact ? 'compact' : 'default');
  const cols = data[0]?.length ?? 1;
  const colMinWidth =
    resolvedSize === 'visual44'
      ? '44px'
      : colLabels
      ? resolvedSize === 'compact'
        ? '2.5rem'
        : '3.5rem'
      : resolvedSize === 'compact'
      ? '2.5rem'
      : '3rem';
  const colTrack = colLabels ? '1fr' : 'auto';
  const isVisual44 = resolvedSize === 'visual44';

  return (
    <div className={`inline-flex flex-col items-center ${isVisual44 ? 'gap-1' : 'gap-2'}`}>
      {label && (
        <span
          className={`font-semibold text-[#475569] ${
            isVisual44
              ? 'text-[15px] leading-tight min-[1100px]:text-[13px]'
              : 'text-[15px] min-[1100px]:text-[14px]'
          }`}
        >
          {label}
        </span>
      )}
      <div className="inline-flex items-end">
        {rowLabels && rowLabels.length > 0 && (
          <div
            className="mr-2.5 grid gap-2 py-2 text-right text-[15px] font-medium text-[#64748B] min-[1100px]:text-[13px]"
            style={{
              gridTemplateRows: `repeat(${data.length}, minmax(${resolvedSize === 'compact' ? '2.5rem' : '3rem'}, auto))`,
            }}
          >
            {rowLabels.map((rLbl, rIdx) => {
              const isRowLabelHighlighted = softHighlightRow === rIdx;
              return (
                <span
                  key={rLbl}
                  className={`flex items-center justify-end whitespace-nowrap rounded-md border px-1.5 py-0.5 transition-colors duration-150 motion-reduce:transition-none ${
                    isRowLabelHighlighted
                      ? 'border-blue-500 bg-blue-100 font-semibold text-blue-800'
                      : 'border-transparent'
                  }`}
                >
                  {rLbl}
                </span>
              );
            })}
          </div>
        )}

        <div className="inline-flex flex-col items-stretch">
          {colLabels && colLabels.length > 0 && (
            <div
              className="mb-1.5 grid gap-2 px-3 text-center text-[15px] font-medium text-[#64748B] min-[1100px]:text-[13px]"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${colMinWidth}, ${colTrack}))`,
              }}
            >
              {colLabels.map((cLbl, cIdx) => {
                const isColLabelHighlighted = softHighlightCol === cIdx;
                return (
                  <span
                    key={cLbl}
                    className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 transition-colors duration-150 motion-reduce:transition-none ${
                      isColLabelHighlighted
                        ? 'border-blue-500 bg-blue-100 font-semibold text-blue-800'
                        : 'border-transparent'
                    }`}
                  >
                    {cLbl}
                  </span>
                );
              })}
            </div>
          )}

          <div className="matrix-brackets inline-block text-[#0F172A]">
            <div
              className={`grid ${isVisual44 ? 'gap-[6px]' : 'gap-2'}`}
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${colMinWidth}, ${colTrack}))`,
              }}
            >
              {data.map((row, rIdx) =>
                row.map((val, cIdx) => {
                  const isRowActive = highlightRow === rIdx;
                  const isColActive = highlightCol === cIdx;
                  const isSoftAxis =
                    softHighlightRow === rIdx || softHighlightCol === cIdx;
                  const isExactCell =
                    highlightCell?.row === rIdx && highlightCell?.col === cIdx;
                  const isFocusCell =
                    focusCell?.row === rIdx && focusCell?.col === cIdx;

                  let cellStyle = 'bg-slate-50 text-[#0F172A] border-slate-200';
                  if (isExactCell) {
                    const baseGreenOrBlue =
                      highlightColor === 'blue'
                        ? 'bg-blue-600 text-white border-blue-700 font-bold'
                        : 'bg-emerald-600 text-white border-emerald-700 font-bold';
                    cellStyle = isSoftAxis
                      ? `${baseGreenOrBlue} ring-2 ring-blue-500 ring-offset-1`
                      : baseGreenOrBlue;
                  } else if (isRowActive && isColActive) {
                    cellStyle = 'bg-orange-500 text-white border-orange-600 font-bold';
                  } else if (isRowActive) {
                    cellStyle = isFocusCell
                      ? 'bg-blue-700 text-white border-blue-900 ring-2 ring-blue-300 font-bold'
                      : 'bg-blue-600 text-white border-blue-700 font-bold';
                  } else if (isColActive) {
                    cellStyle = isFocusCell
                      ? 'bg-orange-600 text-white border-orange-800 ring-2 ring-orange-300 font-bold'
                      : 'bg-orange-500 text-white border-orange-600 font-bold';
                  } else if (isSoftAxis) {
                    cellStyle =
                      'bg-blue-100 text-blue-950 border-blue-500 font-semibold';
                  } else if (cellColorMode === 'blue') {
                    cellStyle = 'bg-blue-50 text-blue-900 border-blue-200';
                  } else if (cellColorMode === 'orange') {
                    cellStyle = 'bg-orange-50 text-orange-900 border-orange-200';
                  } else if (cellColorMode === 'emerald') {
                    cellStyle = 'bg-emerald-50 text-emerald-900 border-emerald-200';
                  }

                  const interactive = Boolean(onCellClick);
                  const sizeClasses = isVisual44
                    ? 'h-[44px] min-w-[44px] px-1.5 text-[18px] sm:text-[19px] leading-none'
                    : resolvedSize === 'compact'
                    ? 'min-h-[44px] min-w-[44px] px-2 py-2 text-[15px] min-[1100px]:min-h-[40px] min-[1100px]:min-w-0 min-[1100px]:text-[14px]'
                    : 'min-h-[48px] px-2 py-2 text-[16px]';

                  return interactive ? (
                    <button
                      key={`${rIdx}-${cIdx}`}
                      type="button"
                      onClick={() => onCellClick?.(rIdx, cIdx)}
                      className={`tabular-nums flex items-center justify-center rounded-xl border font-semibold transition-transform duration-150 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 focus-visible:outline-2 focus-visible:outline-blue-600 ${sizeClasses} ${cellStyle}`}
                    >
                      {val}
                    </button>
                  ) : (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`tabular-nums flex items-center justify-center rounded-xl border font-semibold transition-colors duration-150 motion-reduce:transition-none ${sizeClasses} ${cellStyle}`}
                    >
                      {val}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
