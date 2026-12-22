import { useState } from 'react';
import { Download, LogOut, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import type { GardenState } from '../types';

interface AccountModalProps {
  open: boolean;
  state: GardenState;
  onClose: () => void;
  onToggleAmbient: () => void;
  onToggleAutoSeal: () => void;
  onExportJson: () => void;
  onSwitchAccount: () => void;
  onDeleteAllData: () => void;
}

export function AccountModal({
  open,
  state,
  onClose,
  onToggleAmbient,
  onToggleAutoSeal,
  onExportJson,
  onSwitchAccount,
  onDeleteAllData,
}: AccountModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E3934]/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="花园档案与隐私设置"
      onClick={() => {
        setConfirmDelete(false);
        onClose();
      }}
    >
      <div
        className="paper-texture w-full max-w-md rounded-[28px] border border-[#E6DDD0] p-6 text-[#3E3934] shadow-2xl md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6DDD0] pb-4">
          <div>
            <p className="text-xs text-[#6D7D63]">
              {state.isSampleMode ? '样例花园 · 只读体验' : '私密花园档案'}
            </p>
            <h3 className="font-diary mt-1 text-xl font-semibold text-[#3E3934]">
              {state.email}
            </h3>
          </div>
          <button
            type="button"
            aria-label="关闭设置"
            onClick={() => {
              setConfirmDelete(false);
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#7C7268] hover:bg-[#EFE6D8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-2xl border border-[#EDE3D4] bg-[#FFFDF8] px-4 py-3">
            <div>
              <p className="font-medium text-[#3E3934]">雪夜环境音</p>
              <p className="text-xs text-[#7C7268]">默认静音，记住你的选择</p>
            </div>
            <button
              type="button"
              onClick={onToggleAmbient}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#F2E9DB] px-3.5 text-xs font-medium text-[#4A4139] hover:bg-[#E7DAC6]"
            >
              {state.ambientMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{state.ambientMuted ? '开启' : '静音'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#EDE3D4] bg-[#FFFDF8] px-4 py-3">
            <div>
              <p className="font-medium text-[#3E3934]">23:30 轻声提醒</p>
              <p className="text-xs text-[#7C7268]">提醒把今天的对话收进信封</p>
            </div>
            <button
              type="button"
              onClick={onToggleAutoSeal}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-medium transition ${
                state.autoSealEnabled
                  ? 'bg-[#8DA47E] text-[#FFFDF9]'
                  : 'bg-[#F2E9DB] text-[#4A4139]'
              }`}
            >
              {state.autoSealEnabled ? '已开启' : '已关闭'}
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-[#E6DDD0] pt-5">
          <button
            type="button"
            onClick={onExportJson}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#F2E9DB] px-4 text-xs font-medium text-[#3E3934] transition hover:bg-[#E8DBC6]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出全部花园记录（JSON）</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              onClose();
              onSwitchAccount();
            }}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#DFD4C4] bg-[#FFFDF8] px-4 text-xs font-medium text-[#4A4139] transition hover:bg-[#F5EFE3]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>返回河岸切换账户</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-medium text-[#B06046] transition hover:bg-[#B06046]/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>清除本地账户与全部数据</span>
            </button>
          ) : (
            <div className="rounded-2xl bg-[#FBECE7] p-3.5 text-center">
              <p className="text-xs text-[#7E3F29]">
                确定要清空浏览器中的全部手记、照片与对话记录吗？此操作无法撤销。
              </p>
              <div className="mt-3 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full px-4 py-1.5 text-xs text-[#3E3934] hover:bg-[#FFFDF8]"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    onClose();
                    onDeleteAllData();
                  }}
                  className="rounded-full bg-[#B06046] px-4 py-1.5 text-xs font-medium text-white"
                >
                  确认清空
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
