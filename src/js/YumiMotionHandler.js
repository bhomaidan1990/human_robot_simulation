import { Tween, Easing } from "@tweenjs/tween.js";
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
import {
  CCDIKSolver,
  CCDIKHelper,
} from "three/examples/jsm/animation/CCDIKSolver.js";
import {
  Vector3,
  Bone,
  Skeleton,
  SkinnedMesh,
  MeshBasicMaterial,
  BoxGeometry,
  Quaternion,
  Object3D,
  SkeletonHelper,
} from "three";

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

  loadRobot = () => {
    const loader = new ColladaLoader();
    loader.load(yumi_path, (collada) => {
      this.yumi = collada.scene;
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
    if (this.yumi === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.moveXYZValues.bind(null, arm, target_xyz), 3000);
    } else {
      // this.getSkeleton(target_xyz);
      const IKSolver_ = new YuMiIKSolver(
        this.geometry,
        this.material,
        this.skeleton
      );

      let jnts = IKSolver_.getJntVals(target_xyz);
      // this.runik(target_xyz);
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

  createSkeleton = () => {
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
      setTimeout(this.createSkeleton.bind(null), 3000);
    } else {
      //rocksi
      let pos = new Vector3();
      let pos_mm = new Vector3();
      let parent = new Bone();
      var skeleton = new Skeleton();

      console.log(this.yumi);
      for (var i = 2; i < this.links.length; i++) {
        if (this.links[i].includes("_r")) {
          let myLink = this.links[i];
          let link = this.yumi.getObjectByName(myLink);
          if (link != undefined) {
            link.getWorldPosition(pos);
            console.log(link);
            // pos_mm = (
            //   pos.y * 0.8 - 8.8,
            //   pos.z * 0.48 + 0.01,
            //   pos.x * 0.8 - 2.4
            // );
            let bone = new Bone();
            bone.name = myLink;
            bone.robotJoint = myLink.replace("link", "joint");
            parent.add(bone);
            parent.lookAt(pos);
            parent.updateMatrixWorld(); // crucial for worldToLocal!
            bone.position.copy(bone.worldToLocal(pos));
            skeleton.bones.push(bone);
            parent = bone;
          }
        }
      }
      pos = new Vector3();
      pos_mm = new Vector3();
      // "target"
      const targetBone = new Bone();
      targetBone.name = "target";
      // targetBone.position.copy(target_xyz);
      // parent.add( targetBone );
      // skeleton.bones.push( targetBone );

      parent.add(targetBone);
      // pos_mm = (
      //   pos.y * 0.8 - 8.8,
      //   pos.z * 0.48 + 0.01,
      //   pos.x * 0.8 - 2.4
      // );
      parent.lookAt(pos);

      parent.updateMatrixWorld(); // crucial for worldToLocal!
      targetBone.position.copy(targetBone.worldToLocal(pos));
      skeleton.bones.push(targetBone);
      parent = targetBone;

      return skeleton;
    }
  };

  runik = (target_xyz) => {
    if (this.yumi === undefined) {
      /**
       * TODO: target object is undefined in the recursive calls!
       * It will be nice to replace setTimeout by a Promise.
       */
      setTimeout(this.runik.bind(null, target_xyz), 3000);
    } else {
      // Find the skinned mesh corresponding to the end effector

      let skeleton = this.createSkeleton();
      var bones = skeleton.bones;

      // Create a dummy geometry and material for the skinned mesh
      var geometry = new BoxGeometry(1, 1, 1);
      var material = new MeshBasicMaterial({ color: 0xffffff });

      // Create the skinned mesh and bind the skeleton to it
      var mesh = new SkinnedMesh(geometry, material);

      mesh.add(bones[0]); // "root" bone
      mesh.bind(skeleton);

      const iks = [
        {
          target: 8, // "lego target"
          effector: 7, // "gripper_r_base"
          links: [
            { index: 6 }, // yumi_link_7_r
            { index: 5 }, // "yumi_link_6_r"
            { index: 4 }, // "yumi_link_5_r"
            { index: 3 }, // "yumi_link_4_r"
            { index: 2 }, // "yumi_link_3_r"
            { index: 1 }, // "yumi_link_2_r"
            { index: 0 },
          ], // "yumi_link_1_r"
        },
      ];

      this.iksolver = new CCDIKSolver(mesh, iks);

      const ccdikhelper = new CCDIKHelper(mesh, iks, 0.25);
      this.scene.add(ccdikhelper);

      // Define the target position and orientation for the end effector
      // var targetPosition = target_xyz;
      // var targetOrientation = new Quaternion();
      //   mesh.skeleton.bones
      // 			.filter( ( bone ) => bone.name === 'target' )
      // 			.forEach( function ( bone ) {

      // 				bone.position.copy(bone.worldToLocal(target_xyz));

      // } );

      // this.iksolver.update(target_xyz);
      // const targetValues = this.iksolver.ikJoints.map(joint => joint.target);
      //   console.log(targetValues)
      // Update the global matrices of the bones
      // skeleton.update();
      // return solver;
    }
  };
}
