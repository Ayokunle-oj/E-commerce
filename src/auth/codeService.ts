import { demoServer } from "../demo/demoServer";

// One-time codes sent to a customer's email or phone. Sign-up, log-in and password reset all use
// these two calls. To connect the real backend, change the two functions at the bottom.

export const CODE_LENGTH = 6;

export type CodeChannel = "email" | "sms";
export type CodePurpose = "signup" | "login" | "reset";

export interface CodeTarget {
  purpose: CodePurpose;
  channel: CodeChannel;
  /** The email (lower case) or the phone number in +234... form. */
  target: string;
}

export type SendCodeResult =
  | {
      ok: true;
      /** Seconds before another code may be requested. */
      cooldownSec: number;
      /** DEMO ONLY. A real server never returns this; the code goes to the customer's inbox or phone. */
      demoCode?: string;
    }
  | { ok: false; message: string };

export type VerifyCodeResult = { ok: true; token: string } | { ok: false; message: string };

export const sendCode = (target: CodeTarget): Promise<SendCodeResult> => demoServer.sendCode(target);

export const verifyCode = (
  target: Pick<CodeTarget, "purpose" | "target">,
  code: string,
): Promise<VerifyCodeResult> => demoServer.verifyCode({ ...target, code });
