import { Tween, Easing } from "@tweenjs/tween.js";
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
// import { CCDIKSolver } from 'three/addons/animation/CCDIKSolver.js';
// import { Vector3, Bone } from "three";

export class LoadMoveRobot {
  constructor(renderer, scene, camera, target) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.yumi;
    this.kinematics;
    this.target = target;
    this.duration = 1000;
    this.tweenParameters = {};
    this.loadRobot();
  }

  loadRobot() {
    const loader = new ColladaLoader();
    loader.load( yumi_path, ( collada )=> {
      this.yumi = collada.scene;
      this.yumi.traverse( ( child )=> {
          if ( child.isMesh ) {
            // model does not have normals
            child.material.flatShading = true;
          }
      } );

      this.yumi.position.set(0.0, 0.0, -6.0);
      this.yumi.rotation.set(-Math.PI / 2, 0.0, -Math.PI / 2);
      this.yumi.scale.set(20, 20, 20);

      this.yumi.updateMatrix();

      this.kinematics = collada.kinematics;       

      // Add the COLLADA
      this.scene.add( this.yumi );
    
      this.moveJointValues();
      this.moveXYZValues();
    })
  }

  moveXYZValues(){
    // let root = new Bone();
    // let parent = root;
    // let pos = new Vector3();

    // for (const prop in this.kinematics.joints) {
    //   if (prop in this.kinematics.joints) {
    //     if (!this.kinematics.joints[prop].static) {
    //       let link = this.kinematics.getLinkForJoint(prop);
    //       link.getWorldPosition(pos);
          
    //       let bone = new Bone();
    //       parent.add(bone);
    //       parent.lookAt(pos);
    //       parent.updateMatrixWorld();  // crucial for worldToLocal!
    //       bone.position.copy(bone.worldToLocal(pos));
              
    //       parent = bone;
    //     }
    //   }
    // }
    // console.log(parent);
  }

  moveJointValues() {
    for (const prop in this.kinematics.joints) {
      if (prop in this.kinematics.joints) {
        if (!this.kinematics.joints[prop].static) {
          const old = this.tweenParameters[prop];
          const position = old ? old : this.kinematics.getJointValue(prop);
          this.tweenParameters[prop] = position;
        }
      }
    }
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

  controlGripper(){

  }
}