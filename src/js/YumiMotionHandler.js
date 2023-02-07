import { Object3D, MathUtils } from "three";
import { ColladaLoader } from "three/addons/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
import TWEEN from '@tweenjs/tween.js';
// import { TWEEN } from 'three/addons/libs/tween.module.min.js';
/****************************************************
 * // Usage Example
 * var position = { x: 100, y: 0 };
 * // Create a tween for position first
 * var tween = new TWEEN.Tween(position);
 * // Then tell the tween we want to 
 * // animate the x property over 1000 milliseconds
 * tween.to({ x: 200 }, 1000);
 ****************************************************/
const tweenParameters = {};

export class YuMiMotion {
    /**
     * 
     * @param {*} scene 
     * @param {*} joint_vlaues 
     */
    constructor(scene, joint_vlaues) {
      this.scene = scene;
      this.init_jnt_vals = joint_vlaues;
      this.kinematics = null;
      
      this.loader = new ColladaLoader();
      this.yumi_model = new Object3D();
      this.loadYuMi();
      
      
  }

  loadYuMi = () => {
    const onLoad = (result, yumi, kinematics) => {
      console.log(result);
      const model = result.scene.children[0];
      yumi.add(model.clone(true));
      yumi.traverse(function (child) {
        if (child.isMesh) {
          child.material.flatShading = true;
        }
      });
      kinematics = result.kinematics; 

      
      // this.setupTween()
    };

      this.loader.load(yumi_path, (collada) => 
          onLoad(collada, this.yumi_model, this.kinematics)
        ),
        undefined,
        function (error) {
          console.log("An error happened", error);
        };


        this.yumi_model.position.set(0.0, 0.0, -6.0);
        this.yumi_model.rotation.set(-Math.PI / 2, 0.0, -Math.PI/2);
        this.yumi_model.scale.set(20, 20, 20);
  
        this.scene.add(this.yumi_model);

    //   async function loadPromise(kinematics) { 
    //     let mypromise = new Promise (function(resolve){
    //     if (kinematics != null){
    //       console.log("asdasdasdas");
    //       resolve("loaded");
    //     } 
    //   })
    //   return await mypromise;
    // }
    //   loadPromise(this.kinematics);
    
  };

  moveYuMi = (arm, jnt_vals, speed) => {
    console.log(arm, jnt_vals, speed);
  };
  
  setupTween = () => {
    const duration = MathUtils.randInt( 1000, 5000 );
    const target = {};
    console.log("kinematics.joints", this.kinematics.joints);
    console.log("tweenParameters", tweenParameters);
    
    for ( const prop in this.kinematics.joints ) {
      if ( this.kinematics.joints.hasOwnProperty( prop ) ) {
        if ( ! this.kinematics.joints[ prop ].static ) {
          const joint = this.kinematics.joints[ prop ];
          const old = tweenParameters[ prop ];
          const position = old ? old : joint.zeroPosition;
          tweenParameters[ prop ] = position;
          target[ prop ] = MathUtils.randInt( joint.limits.min, joint.limits.max );
        }
      }
    }
    console.log("tweenParameters", tweenParameters);
    var kinematicsTween = new TWEEN.Tween( tweenParameters ).to( target, duration ).easing( TWEEN.Easing.Quadratic.Out )
      .onUpdate( function ( object ) {
        console.log(object);
      for ( const prop in this.kinematics.joints ) {
        if ( this.kinematics.joints.hasOwnProperty( prop ) ) {
          if ( ! this.kinematics.joints[ prop ].static ) {
            this.kinematics.setJointValue( prop, object[ prop ] );
          }
        }
      }
    } ).start();
    // setTimeout( this.setupTween(this.kinematics), duration );
    
  }
  
}
