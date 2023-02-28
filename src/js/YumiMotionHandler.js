import { Tween, Easing } from "@tweenjs/tween.js";

/********************
 * MoveRobot Class  |
 *******************/
export class MoveRobot {
  constructor(kinematics, target, duration = 1000) {
    this.kinematics = kinematics;
    this.target = target;
    this.duration = duration;
    this.tweenParameters = {};
    this.setupTween();
  }

  setupTween() {
    //
    for (const prop in this.kinematics.joints) {
      if (prop in this.kinematics.joints) {
        if (!this.kinematics.joints[prop].static) {
          const old = this.tweenParameters[prop];
          const position = old ? old : this.kinematics.getJointValue(prop);
          this.tweenParameters[prop] = position;
        }
      }
    }
    //
    this.kinematicsTween = new Tween(this.tweenParameters)
      .to(this.target, this.duration)
      .easing(Easing.Quadratic.Out)
      .onUpdate((object) => {
        for (const prop in this.kinematics.joints) {
          if (prop in this.kinematics.joints) {
            if (!this.kinematics.joints[prop].static) {
              this.kinematics.setJointValue(prop, object[prop]);
            }
          }
        }
      })
      .start();
  }
}