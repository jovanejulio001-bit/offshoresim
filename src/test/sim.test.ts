import { describe, it, expect, beforeEach } from "vitest";
import { S, createSim, step, opRot, opSlips, opKick, opBop } from "@/game/sim";
import { advancePlayerMovement, tryMove } from "@/game/world";

const run = (sec: number) => { for (let t = 0; t < sec; t += 0.05) step(0.05); };
beforeEach(() => Object.assign(S, createSim()));

describe("drilling rules", () => {
  it("lever up raises, down lowers, neutral stops the top drive", () => {
    S.lever = -1; run(2); const low = S.h; expect(low).toBeLessThan(28);
    S.lever = 0; run(2); expect(Math.abs(S.h - low)).toBeLessThan(1); expect(S.vel).toBeCloseTo(0, 3);
    const stop = S.h; S.lever = 1; run(2); expect(S.h).toBeGreaterThan(stop);
  });
  it("rotation needs mud circulation", () => {
    opRot(); expect(S.rotOn).toBe(0);
    S.pumpOn = 1; run(3); opRot(); expect(S.rotOn).toBe(1);
  });
  it("slips cannot be released before the pipe is connected", () => {
    S.hole = 3000; S.lever = -1; run(18); S.lever = 0; run(2);
    opSlips(); expect(S.slips).toBe(1); expect(S.needConn).toBe(1);
    opSlips(); expect(S.slips).toBe(1);
  });
  it("closing the BOP stops the influx during a kick", () => {
    opKick(); run(1); expect(S.influx).toBeGreaterThan(0);
    opBop(); run(1); expect(S.influx).toBe(0); expect(S.fout).toBe(0);
  });
});

describe("player movement", () => {
  it("moves toward the stairs from the initial spawn", () => {
    const p = { x: 11, y: 0, z: 20 };

    tryMove(p, 0, -2);

    expect(p).toEqual({ x: 11, y: 0, z: 18 });
  });

  it("keeps the player inside the deck bounds", () => {
    const p = { x: 27, y: 0, z: 20 };

    tryMove(p, 2, 0);

    expect(p).toEqual({ x: 27, y: 0, z: 20 });
  });

  it("recovers movement time after a dropped frame without tunnelling", () => {
    const delayed = { x: 11, y: 0, z: 20, heading: Math.PI, speed: 0 };
    const steady = { ...delayed };

    advancePlayerMovement(delayed, { x: 0, z: -1 }, false, 0.25);
    for (let i = 0; i < 5; i++) advancePlayerMovement(steady, { x: 0, z: -1 }, false, 0.05);

    expect(delayed.x).toBeCloseTo(steady.x, 8);
    expect(delayed.z).toBeCloseTo(steady.z, 8);
    expect(delayed.z).toBeLessThan(20);
  });

  it("accelerates into a walk and brakes without an instant stop", () => {
    const p = { x: 11, y: 0, z: 20, heading: Math.PI, speed: 0 };

    advancePlayerMovement(p, { x: 0, z: -1 }, false, 0.1);
    const earlySpeed = p.speed;
    advancePlayerMovement(p, { x: 0, z: -1 }, false, 0.1);
    const laterSpeed = p.speed;
    advancePlayerMovement(p, { x: 0, z: 0 }, false, 0.1);

    expect(laterSpeed).toBeGreaterThan(earlySpeed);
    expect(p.speed).toBeGreaterThan(0);
    expect(p.speed).toBeLessThan(laterSpeed);
  });

  it("turns the body toward a new direction over several frames", () => {
    const p = { x: 11, y: 0, z: 20, heading: 0, speed: 2.6 };

    advancePlayerMovement(p, { x: 1, z: 0 }, false, 0.05);

    expect(p.heading).toBeGreaterThan(0);
    expect(p.heading).toBeLessThan(Math.PI / 2);
    expect(p.x).toBeGreaterThan(11);
    expect(p.z).toBeGreaterThan(20);
  });

  it("takes the short turn across the negative-pi/positive-pi boundary", () => {
    const p = { x: 11, y: 0, z: 20, heading: -Math.PI + 0.05, speed: 2.6 };

    advancePlayerMovement(p, { x: 0, z: -1 }, false, 0.05);

    expect(Math.abs(Math.abs(p.heading) - Math.PI)).toBeLessThan(0.1);
  });

  it("reports no locomotion when a collision prevents movement", () => {
    const p = { x: 18.55, y: 0, z: 10, heading: Math.PI / 2, speed: 2.6 };

    const actualSpeed = advancePlayerMovement(p, { x: 1, z: 0 }, false, 0.1);

    expect(p.x).toBe(18.55);
    expect(p.speed).toBe(2.6);
    expect(actualSpeed).toBe(0);
  });

  it("caps diagonal movement at normal walking speed", () => {
    const straight = { x: 11, y: 0, z: 20, heading: Math.PI, speed: 0 };
    const diagonal = { ...straight, heading: (3 * Math.PI) / 4 };

    advancePlayerMovement(straight, { x: 0, z: -1 }, false, 0.25);
    advancePlayerMovement(diagonal, { x: 1, z: -1 }, false, 0.25);

    expect(Math.hypot(diagonal.x - 11, diagonal.z - 20)).toBeCloseTo(Math.hypot(straight.x - 11, straight.z - 20), 8);
  });

  it("moves faster when running than when walking", () => {
    const walker = { x: 11, y: 0, z: 20, heading: Math.PI, speed: 0 };
    const runner = { ...walker };

    for (let i = 0; i < 20; i++) {
      advancePlayerMovement(walker, { x: 0, z: -1 }, false, 0.05);
      advancePlayerMovement(runner, { x: 0, z: -1 }, true, 0.05);
    }

    const walkDistance = Math.hypot(walker.x - 11, walker.z - 20);
    const runDistance = Math.hypot(runner.x - 11, runner.z - 20);
    expect(runDistance).toBeGreaterThan(walkDistance * 1.5);
  });
});
