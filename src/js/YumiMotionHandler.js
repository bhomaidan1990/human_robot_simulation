import { Object3D, MathUtils } from "three";
import { ColladaLoader } from "three/addons/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
// import { TWEEN } from "@tweenjs/tween.js";
import { TWEEN } from 'three/addons/libs/tween.module.min.js';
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
let kinematics, kinematicsTween;
export class YuMiMotion {
    /**
     * 
     * @param {*} scene 
     * @param {*} joint_vlaues 
     */
    constructor(scene, joint_vlaues) {
      this.scene = scene;
      this.init_jnt_vals = joint_vlaues;
      this.yumi_init_joints_obj = {}; let count =1;
      for (let i = 0; i < this.init_jnt_vals.length; i+=2){
        this.yumi_init_joints_obj["yumi_joint_"+count+"_l"]=this.init_jnt_vals[i];
        this.yumi_init_joints_obj["yumi_joint_"+count+"_r"]=this.init_jnt_vals[i+1];
        count++;
      }
      console.log(this.yumi_init_joints_obj);
      this.loader = new ColladaLoader();
      this.yumi_model = new Object3D();
      // this.kinematics,this.kinematicsTween;
      this.loadYuMi()
  }

  loadYuMi = () => {
    const onLoad = (result, yumi) => {
      console.log(result);
      const model = result.scene.children[0];
      yumi.add(model.clone(true));
      yumi.traverse(function (child) {
        if (child.isMesh) {
          child.material.flatShading = true;
        }
      });
      kinematics = result.kinematics; 

      this.yumi_model.position.set(0.0, 0.0, -6.0);
      this.yumi_model.rotation.set(-Math.PI / 2, 0.0, -Math.PI/2);
      this.yumi_model.scale.set(20, 20, 20);
      this.yumi_model.updateMatrix();

      this.scene.add(this.yumi_model);
      
      //see if can load these functions after the model is added on the screen 
      setupTween();
       animate()
    };

    this.loader.load(yumi_path, (collada) =>
      onLoad(collada, this.yumi_model)
    ),
      undefined,
      function (error) {
        console.log("An error happened", error);
      };

      
    
  };

  moveYuMi = (arm, jnt_vals, speed) => {
    console.log(arm, jnt_vals, speed);
  };
  
  setupTween = () => {

    
  }
  

  // render = () => {

  //   const timer = Date.now() * 0.0001;

  //   this.camera.position.x = Math.cos( timer ) * 20;
  //   this.camera.position.y = 10;
  //   this.camera.position.z = Math.sin( timer ) * 20;

  //   this.camera.lookAt( 0, 5, 0 );

  //   this.particleLight.position.x = Math.sin( timer * 4 ) * 3009;
  //   this.particleLight.position.y = Math.cos( timer * 5 ) * 4000;
  //   this.particleLight.position.z = Math.cos( timer * 4 ) * 3009;

  //   this.renderer.render( this.scene, this.camera );

  // }
}

function animate(time){
  requestAnimationFrame( animate );

				
				
				TWEEN.update(time);
}
function setupTween(){
  const duration = MathUtils.randInt( 1000, 5000 );
    const target = {};
    console.log(kinematics.joints);
    console.log(tweenParameters);
    
    for ( const prop in kinematics.joints ) {
      if ( kinematics.joints.hasOwnProperty( prop ) ) {
        if ( ! kinematics.joints[ prop ].static ) {
          const joint = kinematics.joints[ prop ];
          // if (tweenParameters=={}){
          //   if (yumi_init_joints_obj.hasOwnProperty(prop)){
          //     tweenParameters [prop] = yumi_init_joints_obj[prop]
          //   }
          // }
          const old = tweenParameters[ prop ];
          const position = old ? old : joint.zeroPosition;
          tweenParameters[ prop ] = position;
          target[ prop ] = MathUtils.randInt( joint.limits.min, joint.limits.max );
        }
      }
    }
    console.log(tweenParameters);
    kinematicsTween = new TWEEN.Tween( tweenParameters ).to( target, duration ).easing( TWEEN.Easing.Quadratic.Out )
      .onUpdate( function ( object ) {
        console.log(object);
      for ( const prop in kinematics.joints ) {
        if ( kinematics.joints.hasOwnProperty( prop ) ) {
          if ( ! kinematics.joints[ prop ].static ) {
            kinematics.setJointValue( prop, object[ prop ] );
          }
        }
      }
    } ).start();
    setTimeout( setupTween(), duration );
}
