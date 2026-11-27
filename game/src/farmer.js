// Gobble Dash — the farmer: chase, search and corner.
// One job: the hunter's brain. He gains on the turkey after every stumble,
// searches haystacks when the turkey hides, and grabs the bird when close.
import { PHYSICS, VIEW } from './config.js';

export const FarmerState = {
  CHASE: 'chase',     // sprinting after the turkey
  SEARCH: 'search',   // the turkey hid: he stops, looks around, loses ground
  CORNER: 'corner',   // late in a stage he sprints hard to cut the turkey off
};

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PHYSICS.turkeyX - 170; // starts a safe way behind
    this.y = VIEW.groundY;
    this.state = FarmerState.CHASE;
    this.stateUntil = 0;
    this.huntPhase = 0;
    this.spottedFlash = 0;
    this.grabs = 0;
  }

  // Distance behind the turkey, in pixels. 0 means caught.
  get gap() {
    return PHYSICS.turkeyX - this.x;
  }

  // A stumble lets the farmer surge forward.
  lunge(pixels) {
    this.x += pixels;
  }

  // The turkey vanished into a haystack: the farmer stops to search.
  startSearch(now, seconds, found) {
    this.state = FarmerState.SEARCH;
    this.stateUntil = now + seconds;
    this.foundTurkey = found;
    if (found) this.spottedFlash = now + 0.9;
  }

  update(dt, now, speed, stage, turkeyHidden) {
    if (this.state === FarmerState.SEARCH) {
      // Searching: he shuffles in place, then gives up and falls back.
      this.huntPhase += dt * 3;
      if (now >= this.stateUntil) {
        this.state = FarmerState.CHASE;
        this.x -= 60; // searching cost him ground
      }
      return;
    }
    if (this.state === FarmerState.CORNER && now >= this.stateUntil) {
      this.state = FarmerState.CHASE;
    }
    // The turkey is fixed on screen and the camera follows it, so the
    // farmer's screen speed is his ground speed minus the turkey's: a
    // negative delta means he falls behind, a positive one that he closes.
    // A clean run lets him drift back slowly; past 280 px he hurries to
    // stay in view; cornering he surges hard to cut the turkey off.
    let delta;
    if (this.state === FarmerState.CORNER) delta = 70;
    else if (this.gap > 280) delta = 25;
    else if (this.gap < 90) delta = -70;
    else delta = -30;
    this.x += delta * dt;
    // He can never run past the turkey's screen position.
    this.x = Math.min(this.x, PHYSICS.turkeyX - PHYSICS.farmerCatchDistance + 4);
    this.huntPhase += dt * 11;
  }

  // Late in a stage, when the turkey is far ahead, he tries to cut it off:
  // a short surge that scares but cannot catch a turkey with room to spare.
  maybeCorner(now, distanceInStage, stageLength) {
    if (this.state !== FarmerState.CHASE) return;
    if (this.gap < 160) return;
    if (distanceInStage > stageLength * 0.7 && Math.random() < 0.004) {
      this.state = FarmerState.CORNER;
      this.stateUntil = now + 1.2;
    }
  }

  get caughtTurkey() {
    return this.gap <= PHYSICS.farmerCatchDistance;
  }
}
