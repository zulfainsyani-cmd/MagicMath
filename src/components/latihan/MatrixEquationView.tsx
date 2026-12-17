import { MutableRefObject } from 'react';
import { formatIndoNumber } from '../../data/exercisesData';
import {
  ExecutionMatrixSpec,
  GeneratedMission,
  MatrixTargetSpec,
} from '../../types';
import { parseIndoNumber } from '../../utils/exerciseMatrixCheck';

interface MatrixEquationViewProps {
  soal: GeneratedMission;
  operands: MatrixTargetSpec[];
  resultMatrices: ExecutionMatrixSpec[];
  mode: 'stage3' | 'stage4';
  matrixInputs?: Record<string, string[][]>;
  isChecked?: boolean;
  isLocked?: boolean;
  onCellChange?: (
    matrixId: string,
    rowIdx: number,
    colIdx: number,
    rawVal: string
  ) => void;
  activeInputRef?: MutableRefObject<HTMLElement | null>;
}

function getColMinWidth(cols: number, colLabels: string[]): string {
  const longest = Math.max(0, ...colLabels.map((l) => l.length));
  if (cols === 1) {
    return longest > 12 ? '5.75rem' : '4.25rem';
  }
  if (cols >= 3) {
    return longest > 10 ? '4rem' : '3.1rem';
  }
  return longest > 11 ? '4.25rem' : '3.15rem';
}

function ReadOnlyOperandMatrix({
  title,
  values,
  rowLabels,
  colLabels,
  tone = 'default',
}: {
  title: string;
  values: number[][];
  rowLabels: string[];
  colLabels: string[];
  tone?: 'default' | 'result';
}) {
  const cols = values[0]?.length ?? 1;
  const minW = getColMinWidth(cols, colLabels);

  return (
    <div className="flex shrink-0 flex-col items-center">
      <span
        className={`mb-1.5 text-center text-[12.5px] font-bold leading-tight ${
          tone === 'result' ? 'text-emerald-800' : 'text-[#0F172A]'
        }`}
      >
        {title}
      </span>

      <div className="inline-flex items-end">
        {rowLabels.length > 0 && (
          <div
            className="mr-2 grid gap-1.5 py-2 text-right text-[11.5px] font-semibold text-[#475569]"
            style={{
              gridTemplateRows: `repeat(${values.length}, 2.35rem)`,
            }}
          >
            {rowLabels.map((lbl, idx) => (
              <span
                key={`${lbl}-${idx}`}
                className="flex items-center justify-end whitespace-nowrap"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}

        <div className="inline-flex flex-col items-stretch">
          {colLabels.length > 0 && (
            <div
              className="mb-1 grid gap-1.5 px-2.5 text-center text-[11.5px] font-semibold text-[#475569]"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${minW}, 1fr))`,
              }}
            >
              {colLabels.map((cLbl, idx) => (
                <span key={`${cLbl}-${idx}`} className="whitespace-nowrap px-0.5">
                  {cLbl}
                </span>
              ))}
            </div>
          )}

          <div className="matrix-brackets inline-block text-[#0F172A]">
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${minW}, 1fr))`,
              }}
            >
              {values.map((row, rIdx) =>
                row.map((val, cIdx) => (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`tabular-nums flex h-[2.35rem] items-center justify-center rounded-lg border px-1.5 text-[14.5px] font-bold ${
                      tone === 'result'
                        ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                        : 'border-slate-200 bg-white text-[#0F172A]'
                    }`}
                  >
                    {formatIndoNumber(val, 2)}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EditableResultMatrix({
  spec,
  userGrid,
  isChecked,
  isLocked,
  onCellChange,
  activeInputRef,
}: {
  spec: ExecutionMatrixSpec;
  userGrid: string[][];
  isChecked: boolean;
  isLocked: boolean;
  onCellChange?: (
    matrixId: string,
    rowIdx: number,
    colIdx: number,
    rawVal: string
  ) => void;
  activeInputRef?: MutableRefObject<HTMLElement | null>;
}) {
  const cols = spec.expectedMatrix[0]?.length ?? 1;
  const minW = getColMinWidth(cols, spec.colLabels);

  return (
    <div className="flex shrink-0 flex-col items-center">
      <span className="mb-1.5 text-center text-[12.5px] font-bold leading-tight text-blue-800">
        {spec.title}
      </span>

      <div className="inline-flex items-end">
        {spec.rowLabels.length > 0 && (
          <div
            className="mr-2 grid gap-1.5 py-2 text-right text-[11.5px] font-semibold text-[#475569]"
            style={{
              gridTemplateRows: `repeat(${spec.expectedMatrix.length}, 2.35rem)`,
            }}
          >
            {spec.rowLabels.map((lbl, idx) => (
              <span
                key={`${lbl}-${idx}`}
                className="flex items-center justify-end whitespace-nowrap"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}

        <div className="inline-flex flex-col items-stretch">
          {spec.colLabels.length > 0 && (
            <div
              className="mb-1 grid gap-1.5 px-2.5 text-center text-[11.5px] font-semibold text-[#475569]"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${minW}, 1fr))`,
              }}
            >
              {spec.colLabels.map((cLbl, idx) => (
                <span key={`${cLbl}-${idx}`} className="whitespace-nowrap px-0.5">
                  {cLbl}
                </span>
              ))}
            </div>
          )}

          <div className="matrix-brackets inline-block text-[#0F172A]">
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${minW}, 1fr))`,
              }}
            >
              {spec.expectedMatrix.map((row, rIdx) =>
                row.map((expectedVal, cIdx) => {
                  const rawVal = userGrid[rIdx]?.[cIdx] ?? '';
                  const parsed = parseIndoNumber(rawVal);
                  const cellOk =
                    isChecked &&
                    parsed !== null &&
                    Math.abs(parsed - expectedVal) < 0.001;
                  const cellBad = isChecked && !cellOk;

                  return (
                    <input
                      key={`${spec.id}-${rIdx}-${cIdx}`}
                      type="text"
                      inputMode="decimal"
                      disabled={isLocked}
                      aria-label={`${spec.title} baris ${rIdx + 1} kolom ${cIdx + 1}`}
                      value={rawVal}
                      onFocus={(e) => {
                        if (activeInputRef) {
                          activeInputRef.current = e.currentTarget;
                        }
                      }}
                      onBlur={() => {
                        if (activeInputRef) {
                          activeInputRef.current = null;
                        }
                      }}
                      onChange={(e) =>
                        onCellChange?.(spec.id, rIdx, cIdx, e.target.value)
                      }
                      placeholder="0"
                      className={`tabular-nums h-[2.35rem] w-full rounded-lg border text-center text-[14.5px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                        cellOk
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : cellBad
                          ? 'border-rose-500 bg-rose-50 text-rose-900'
                          : 'border-blue-300 bg-white text-[#0F172A]'
                      }`}
                    />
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

function OperatorToken({ symbol }: { symbol: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[16px] font-extrabold text-blue-700 md:mt-10"
    >
      {symbol}
    </span>
  );
}

function EqualsToken() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-8 w-7 shrink-0 items-center justify-center text-[18px] font-extrabold text-[#0F172A] md:mt-10"
    >
      =
    </span>
  );
}

function ScalarToken({ k }: { k: number }) {
  return (
    <span className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-[15px] font-extrabold text-emerald-700 md:mt-10">
      {k} ×
    </span>
  );
}

export function MatrixEquationView({
  soal,
  operands,
  resultMatrices,
  mode,
  matrixInputs = {},
  isChecked = false,
  isLocked = false,
  onCellChange,
  activeInputRef,
}: MatrixEquationViewProps) {
  const opMode = soal.stage2.expectedMode;
  const scalar = soal.stage2.expectedScalar;
  const binaryOpSymbol = soal.stage2.expectedOperations.includes('pengurangan')
    ? '−'
    : soal.stage2.expectedOperations.includes('penjumlahan')
    ? '+'
    : '×';

  const renderResultCard = (spec: ExecutionMatrixSpec) => {
    if (mode === 'stage4') {
      return (
        <ReadOnlyOperandMatrix
          title={spec.title}
          values={spec.expectedMatrix}
          rowLabels={spec.rowLabels}
          colLabels={spec.colLabels}
          tone="result"
        />
      );
    }

    const userGrid =
      matrixInputs[spec.id] ?? spec.expectedMatrix.map((r) => r.map(() => ''));
    return (
      <EditableResultMatrix
        spec={spec}
        userGrid={userGrid}
        isChecked={isChecked}
        isLocked={isLocked}
        onCellChange={onCellChange}
        activeInputRef={activeInputRef}
      />
    );
  };

  if (opMode === 'matmul_compare' && operands.length >= 3 && resultMatrices.length >= 2) {
    const [opQ, opPA, opPB] = operands;
    const isTransposed =
      opQ.expectedRows === opPA.expectedCols && opPA.expectedRows === 1;

    const pairs = [
      {
        key: 'optA',
        left: isTransposed ? opPA : opQ,
        right: isTransposed ? opQ : opPA,
        result: resultMatrices[0],
      },
      {
        key: 'optB',
        left: isTransposed ? opPB : opQ,
        right: isTransposed ? opQ : opPB,
        result: resultMatrices[1],
      },
    ];

    return (
      <div className="space-y-3">
        {pairs.map((pair, idx) => (
          <div
            key={pair.key}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-[#0F172A]">
                Pilihan {idx + 1} · {pair.result.title}
              </span>
              {pair.result.unitLabel && (
                <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
                  {pair.result.unitLabel}
                </span>
              )}
            </div>

            <div className="flex flex-col items-center gap-3 md:flex-row md:items-center md:justify-center md:gap-2.5 md:overflow-x-auto md:pb-1">
              <ReadOnlyOperandMatrix
                title={pair.left.label}
                values={pair.left.values}
                rowLabels={pair.left.rowLabels}
                colLabels={pair.left.colLabels}
              />
              <OperatorToken symbol="×" />
              <ReadOnlyOperandMatrix
                title={pair.right.label}
                values={pair.right.values}
                rowLabels={pair.right.rowLabels}
                colLabels={pair.right.colLabels}
              />
              <EqualsToken />
              {renderResultCard(pair.result)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const mainResult = resultMatrices[0];
  if (!mainResult) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
      {mainResult.unitLabel && (
        <div className="mb-2.5 flex items-center justify-end">
          <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11.5px] font-semibold text-[#475569]">
            Satuan: {mainResult.unitLabel}
          </span>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 md:flex-row md:items-center md:justify-center md:gap-2.5 md:overflow-x-auto md:pb-1">
        {scalar !== undefined && <ScalarToken k={scalar} />}

        {operands[0] && (
          <ReadOnlyOperandMatrix
            title={operands[0].label}
            values={operands[0].values}
            rowLabels={operands[0].rowLabels}
            colLabels={operands[0].colLabels}
          />
        )}

        {operands[1] && (
          <>
            <OperatorToken symbol={binaryOpSymbol} />
            <ReadOnlyOperandMatrix
              title={operands[1].label}
              values={operands[1].values}
              rowLabels={operands[1].rowLabels}
              colLabels={operands[1].colLabels}
            />
          </>
        )}

        <EqualsToken />
        {renderResultCard(mainResult)}
      </div>
    </div>
  );
}
