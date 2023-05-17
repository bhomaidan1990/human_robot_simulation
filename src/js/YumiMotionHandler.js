import { Tween, Easing } from "@tweenjs/tween.js";
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
import {IKSolver} from "../js/IKSolver.js";
import {YuMiSkeletonBuilder} from "../js/YuMiSkeletonBuilder.js";
import {
  SkeletonHelper
} from "three";


export class LoadMoveRobot {
  /**
   * @class: LoadMoveRobot, to load YuMi model, obtain the kinematics, and move the joints
   * @param {*} scene
   */
  constructor(scene) {
    this.scene = scene;
    this.yumi = null;
    this.kinematics = null;
    this.duration = 1000;
    this.target = null;
    this.tweenParameters = {};
    this.modelLoaded = false;

    this.skeleton;

    this.joint_names = {
      left: [
        "yumi_joint_1_l",
        "yumi_joint_2_l",
        "yumi_joint_3_l",
        "yumi_joint_4_l",
        "yumi_joint_5_l",
        "yumi_joint_6_l",
        "yumi_joint_7_l",
      ],
      right: [
        "yumi_joint_1_r",
        "yumi_joint_2_r",
        "yumi_joint_3_r",
        "yumi_joint_4_r",
        "yumi_joint_5_r",
        "yumi_joint_6_r",
        "yumi_joint_7_r",
      ],
      both: [
        "yumi_joint_1_l",
        "yumi_joint_2_l",
        "yumi_joint_3_l",
        "yumi_joint_4_l",
        "yumi_joint_5_l",
        "yumi_joint_6_l",
        "yumi_joint_7_l",
        "yumi_joint_1_r",
        "yumi_joint_2_r",
        "yumi_joint_3_r",
        "yumi_joint_4_r",
        "yumi_joint_5_r",
        "yumi_joint_6_r",
        "yumi_joint_7_r",
      ],
    };

    this.end_effector = {
      left: ["gripper_l_joint", "gripper_l_joint_m"],
      right: ["gripper_r_joint", "gripper_r_joint_m"],
      both: [
        "gripper_l_joint",
        "gripper_l_joint_m",
        "gripper_r_joint",
        "gripper_r_joint_m",
      ],
    };

    this.link_names = {
      left: [
        "yumi_link_1_l",
        "yumi_link_2_l",
        "yumi_link_3_l",
        "yumi_link_4_l",
        "yumi_link_5_l",
        "yumi_link_6_l",
        "yumi_link_7_l",
        "gripper_l_base",
      ],
      right: [
        "yumi_link_1_r",
        "yumi_link_2_r",
        "yumi_link_3_r",
        "yumi_link_4_r",
        "yumi_link_5_r",
        "yumi_link_6_r",
        "yumi_link_7_r",
        "gripper_r_base",
      ],
      both: [
        "yumi_link_1_l",
        "yumi_link_2_l",
        "yumi_link_3_l",
        "yumi_link_4_l",
        "yumi_link_5_l",
        "yumi_link_6_l",
        "yumi_link_7_l",
        "yumi_link_1_r",
        "yumi_link_2_r",
        "yumi_link_3_r",
        "yumi_link_4_r",
        "yumi_link_5_r",
        "yumi_link_6_r",
        "yumi_link_7_r",
        "gripper_l_base",
        "gripper_r_base",
      ],
    };
    this.links = [];

    this.loadRobot();
  }

  loadRobot() {
    /***********************************************************************
     * @function: Load the robot using a promise
     ***********************************************************************/
    return new Promise((resolve, reject)=>{
      const loader = new ColladaLoader();
      loader.load(yumi_path, (collada) => {
        this.yumi = collada.scene;
        this.modelLoaded = true;

        this.yumi.traverse((child) => {
          if (child.isMesh) {
            // model does not have normals
            child.material.flatShading = true;
          }
          if (child.isGroup && this.link_names["both"].includes(child.name)) {
            this.links.push(child);
          }
        });
        this.yumi.position.set(0.0, 0.0, -6.0);
        this.yumi.rotation.set(-Math.PI / 2, 0.0, -Math.PI / 2);
        this.yumi.scale.set(20, 20, 20);
    
        this.yumi.updateMatrix();
        this.kinematics = collada.kinematics;
        console.log(this.kinematics);
        // Add the COLLADA
        this.scene.add(this.yumi);

        resolve(this.yumi);
      }, undefined, reject);
    });
  }

  moveXYZValues = (arm, target_xyz) => {
    /*************************************************************
     * @function: moveXYZValues,
     * ---
     * Parameters:
     * @param: arm, String, 'left', or 'right'.
     * @param: target_xyz. pose in cartesian coordinates (X, Y, Z)
     **************************************************************/
    if (this.yumi === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.moveXYZValues.bind(null, arm, target_xyz), 3000);
    } else {
      // this.getSkeleton(target_xyz);
      
      // let jnts = IKSolver_.getJntVals(target_xyz);

      const YuMiSkeletonBuilder_ = new YuMiSkeletonBuilder(this.links);
      this.skeleton = YuMiSkeletonBuilder_.createSkeleton();
      console.log(this.skeleton)
      
      const IKSolver_ = new IKSolver(
        this.scene,
        this.skeleton
        );
        
        const skeletonHelper = new SkeletonHelper(this.skeleton.bones[0]);
          skeletonHelper.visible = true;
          this.scene.add(skeletonHelper);

      /**
       * TODO: to add conditions and repeat this call for the other arm in
       * case of 'both' arms ar selected
       */
      // this.moveJointValues(arm, jnts);
    }
  };
  
  async waitForModel() {
    /***********************************************************************
     * @function: Wait till yumi is loaded to perform other functions
     ***********************************************************************/
    if (!this.modelLoaded) {
      await new Promise(resolve => {
        const checkModelLoaded = () => {
          if (this.modelLoaded) {
            resolve();
          } else {
            requestAnimationFrame(checkModelLoaded);
          }
        };

        checkModelLoaded();
      });
    }
  }

  moveJointValues = (arm, target) => {
    /***********************************************************************
     * @function: moveJointValues, to move the joints of the yumi
     * ---
     * Parameters:
     * @param: arm, String, 'left', 'right', or 'both'.
     * @param: target, object, containing degree that each joint would move
     ***********************************************************************/

    // if (this.yumi) {
    this.waitForModel()
      .then(() => {
        if (target !== undefined) {
          this.target = target;
        }
        this.joint_names[arm].forEach((joint) => {
          if (!this.kinematics.joints[joint].static) {
            const old = this.tweenParameters[joint];
            const position = old ? old : this.kinematics.getJointValue(joint);
            this.tweenParameters[joint] = position;
          }
        });
        this.kinematicsTween = new Tween(this.tweenParameters)
          .to(this.target, this.duration)
          .easing(Easing.Quadratic.Out)
          .onUpdate((object) => {
            this.joint_names[arm].forEach((joint) => {
              if (!this.kinematics.joints[joint].static) {
                this.kinematics.setJointValue(joint, object[joint]);
              }
            });
          })
          .start();
          console.log('Robot moved successfully.');
    })
    .catch((error) => {
      console.error('Error moving robot:', error);
    });
  };

  controlGripper = (arm, act_idx, val = null) => {
    /***********************************************************************
     * @function: controlGripper, to Open, Close, or Move YuMi Grippers.
     * ---
     * Parameters:
     * @param: arm, String, 'left', 'right', or 'both'.
     * @param: act_idx, Number, 1: Grip_In, 2: Grip_Out, 3: Move_To val.
     * @param: val, Number, should be between the limits [0.0 - 0.025]
     ***********************************************************************/
    /**
     * TODO: To Tween the setJointValue according to the this.duration time.
     */
    if (act_idx === 1) {
      this.end_effector[arm].forEach((finger) =>
        this.kinematics.setJointValue(finger, 0.0)
      );
    } else if (act_idx === 2) {
      this.end_effector[arm].forEach((finger) =>
        this.kinematics.setJointValue(finger, 0.025)
      );
    } else if (act_idx === 3) {
      if (val !== null) {
        if (val >= 0.0 && val <= 0.25) {
          this.end_effector[arm].forEach((finger) =>
            this.kinematics.setJointValue(finger, val)
          );
        } else {
          console.warn(
            "Gripper finger values has to be between 0.0 and 0.025!"
          );
        }
      } else {
        console.warn("Wrong Gripper Move_To value!");
      }
    } else {
      console.warn("Gripper Parameters has to be 1, 2, or 3!");
    }
  };
}
