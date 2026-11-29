import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as PasskeyLoginDemo: click 패스키로 로그인 → 생체 인증 확인 → 로그인됐어요. */
export function PasskeyLoginThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[18px] h-[98px] w-[140px] rounded-xl border border-slate-200 bg-white p-[8px]">
        <p className="text-[7px] font-semibold text-slate-900">패스키로 로그인</p>
        <p className="mt-[2px] text-[5.5px] text-slate-500">sky@example.com</p>

        <div className="thumb-anim thumb-passkey-idle mt-[10px] space-y-[5px]">
          <p className="rounded-md bg-slate-900 py-[5px] text-center text-[5.8px] font-medium text-white">
            패스키로 로그인
          </p>
          <p className="rounded-md border border-slate-200 py-[4px] text-center text-[5.2px] text-slate-600">
            비밀번호 입력 화면
          </p>
        </div>

        <div className="thumb-anim thumb-passkey-done absolute inset-x-[8px] bottom-[12px] rounded-lg bg-emerald-50 p-[7px] opacity-0">
          <p className="text-[6px] font-medium text-emerald-800">생체 인증 확인</p>
          <p className="mt-[2px] text-[5.5px] text-emerald-700">패스키로 로그인</p>
        </div>
      </div>
      <ThumbCursor motion="thumb-passkey-cursor" />
    </ThumbStage>
  );
}
