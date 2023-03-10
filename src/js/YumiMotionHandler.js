import { Tween, Easing } from "@tweenjs/tween.js";
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
import { CCDIKSolver } from "three/examples/jsm/animation/CCDIKSolver.js";
import { Vector3, Bone, Skeleton } from "three";

class YuMiIKSolver {
  /**
   * @class: YuMiIKSolver, to get the joint values from the Carteian Pose.
   * @param {*} kinematics 
   */
  constructor(yumi) {
    this.yumi = yumi;
    this.mesh = null;
    this.iks = null;
    
    /**
     * TODO: to fix solver parameters
     */
    // this.solve();
  }

  solve = (xyz_pos) => {
    /**
     * TODO: this function implementation.
     * https://threejs.org/docs/#examples/en/animations/CCDIKSolver
     */    

    /**
     * TODO: get IKs like in example
     */
  };

  getJntVals = (xyz_pos) => {
    
    // this.solver = new CCDIKSolver(this.yumi, this.skeleton);

    /**
     * TODO: this solve should return the jnt_vals from xyz pos.
     */
    // this.solve(xyz_pos);
    let jnt_vals = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
    return jnt_vals;
  };
}

export class LoadMoveRobot {
  /**
   * @class: LoadMoveRobot, to load and move YuMi Avatar
   * @param {*} scene
   */
  constructor(scene) {
    this.scene = scene;
    this.yumi;
    this.kinematics;
    this.duration = 1000;
    this.target = null;
    this.tweenParameters = {};

    this.geomerty = []; this.material = [];
    this.skeleton;

    this.joints = {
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
      left:  ["gripper_l_joint", "gripper_l_joint_m"],
      right: ["gripper_r_joint", "gripper_r_joint_m"],
      both: [
        "gripper_l_joint",
        "gripper_l_joint_m",
        "gripper_r_joint",
        "gripper_r_joint_m",
      ],
    };
    this.links = {
      left: [
        "yumi_link_1_l",
        "yumi_link_2_l",
        "yumi_link_3_l",
        "yumi_link_4_l",
        "yumi_link_5_l",
        "yumi_link_6_l",
        "yumi_link_7_l",
      ],
      right: [
        "yumi_link_1_r",
        "yumi_link_2_r",
        "yumi_link_3_r",
        "yumi_link_4_r",
        "yumi_link_5_r",
        "yumi_link_6_r",
        "yumi_link_7_r",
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
      ],
    };
    this.loadRobot();
  }

  loadRobot = () => {
    const loader = new ColladaLoader();
    loader.load(yumi_path, (collada) => {
      this.yumi = collada.scene;
      this.yumi.traverse((child) => {
        if (child.isMesh) {
          // model does not have normals
          child.material.flatShading = true;
        }
      });
      this.yumi.position.set(0.0, 0.0, -6.0);
      this.yumi.rotation.set(-Math.PI / 2, 0.0, -Math.PI / 2);
      this.yumi.scale.set(20, 20, 20);

      this.yumi.updateMatrix();
      this.kinematics = collada.kinematics;
      // Add the COLLADA
      this.scene.add(this.yumi);
      // this.moveJointValues("left"); 
      // this.moveXYZValues("right", this.xyz_pos);
      // this.controlGripper("right", 2);
    });
  };

  moveXYZValues = (arm, target_xyz) => {
    /*************************************************************
     * @function: moveXYZValues, 
     * ---
     * Parameters:
     * @param: arm, String, 'left', or 'right'.
     * @param: target_xyz. pose in cartesian coordinates (X, Y, Z)
     **************************************************************/
    this.getSkeleton(target_xyz);
    if (this.skeleton === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.moveXYZValues.bind(null, arm, target_xyz), 3000);
    } else{
      const IKSolver_ = new YuMiIKSolver(this.yumi);

      let jnts = IKSolver_.getJntVals(target_xyz);
      /**
       * TODO: to add conditions and repeat this call for the other arm in
       * case of 'both' arms ar selected
       */
      // this.moveJointValues(arm, jnts);
    }
  };

  moveJointValues = (arm, target) => {
    /***********************************************************************
     * @function: moveJointValues, to Open, Close, or Move YuMi Grippers.
     * ---
     * Parameters:
     * @param: arm, String, 'left', 'right', or 'both'.
     * @param: act_idx, Number, 1: Grip_In, 2: Grip_Out, 3: Move_To val.
     * @param: val, Number, should be between the limits [0.0 - 0.025]
     ***********************************************************************/
    if (target !== undefined) {
      this.target = target;
    }

    if (this.kinematics === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.moveJointValues.bind(null, arm, target), 3000);
    } else {
      this.joints[arm].forEach((joint) => {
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
          this.joints[arm].forEach((joint) => {
            if (!this.kinematics.joints[joint].static) {
              this.kinematics.setJointValue(joint, object[joint]);
            }
          });
        })
        .start();
    }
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

  getSkeleton = (target_xyz) => {
    /**
     * TODO: this function implementation.
     * Hint: https://stackoverflow.com/a/67718748
     * also reading: https://threejs.org/docs/#examples/en/animations/CCDIKSolver
     */
    if (this.yumi === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.getSkeleton.bind(null, target_xyz), 3000);
    } else{
      let bones = [];
      let root = new Bone();
      let parent = root;
      let pos = target_xyz;
      bones.push( parent );
      for (let link_name of this.links.both) {
        let link = this.yumi.getObjectByName(link_name);
        if (link != undefined){
            link.getWorldPosition(pos);
            
            let bone = new Bone();
            parent.add(bone);
            bone.lookAt(pos); 
            bone.updateMatrixWorld();  // crucial for worldToLocal!
            bone.position.copy(bone.worldToLocal(pos));
                
            parent = bone;
            bones.push( parent );
          }
      }
  
      this.skeleton =  new Skeleton( bones );
      /**
       * TODO: see if the yumi object could be used as the skinned mesh that would be passed to teh ik solver
       */
      this.yumi.add( bones[ 0 ] ); // "root" bone
    }
  };
}
