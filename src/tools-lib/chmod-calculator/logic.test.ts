import { describe, expect, it } from "vitest";
import {
  chmodStateToOctal,
  chmodStateToSymbolic,
  computeUmaskDefaults,
  parseOctalChmod,
  parseSymbolicChmod,
} from "./logic";

describe("chmod-calculator logic", () => {
  it("converts octal <-> symbolic with special bits (setuid, setgid, sticky)", () => {
    const state755 = parseOctalChmod("755");
    expect(chmodStateToSymbolic(state755)).toBe("rwxr-xr-x");
    expect(chmodStateToOctal(state755)).toBe("755");

    const state4755 = parseOctalChmod("4755");
    expect(chmodStateToSymbolic(state4755)).toBe("rwsr-xr-x");
    expect(chmodStateToOctal(state4755)).toBe("4755");

    const state1777 = parseOctalChmod("1777");
    expect(chmodStateToSymbolic(state1777)).toBe("rwxrwxrwt");

    const upperSpecial = parseSymbolicChmod("-rwS--S--T");
    expect(chmodStateToOctal(upperSpecial)).toBe("7600");
  });

  it("rejects invalid octal or symbolic strings", () => {
    expect(() => parseOctalChmod("999")).toThrow();
    expect(() => parseSymbolicChmod("rwx")).toThrow();
  });

  it("computes umask defaults for files (666 & ~mask) and directories (777 & ~mask)", () => {
    const res022 = computeUmaskDefaults("022");
    expect(res022.ok).toBe(true);
    expect(res022.fileOctal).toBe("644");
    expect(res022.fileSymbolic).toBe("rw-r--r--");
    expect(res022.dirOctal).toBe("755");
    expect(res022.dirSymbolic).toBe("rwxr-xr-x");

    const res077 = computeUmaskDefaults("077");
    expect(res077.fileOctal).toBe("600");
    expect(res077.dirOctal).toBe("700");
  });
});
