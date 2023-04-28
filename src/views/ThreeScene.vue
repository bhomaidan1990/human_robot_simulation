<template>
  <div id="container"></div>
  <SceneControls
    @rotate-cam="rotateCamera"
    @reset-cam="resetCamera"
    @zoom-cam="zoomCamera"
  />
</template>

<script lang="js">

import { Vector3 } from "three";
import { update } from "@tweenjs/tween.js";
import SceneCreator from "../js/SceneCreator.js";
import SceneControls from "../components/SceneControls.vue";
import CreateLego from "../js/LegoCreator.js";
import { createBase } from "../js/ModelCreator.js";
import { LoadMoveRobot } from "../js/YumiMotionHandler.js";
import { store } from "../js/store";

export default {
  name: "ThreeScene",
  data() {
    return {
      store,
    };
  },
  mounted() {
    this.init();
  },
  methods: {

    animate(){
      requestAnimationFrame( this.animate );
      this.renderer.render(this.scene, this.camera);
      update();
    },

    init() {
      this.container = document.getElementById("container");
      const sceneCreator_ = new SceneCreator(this.container);
      this.renderer = sceneCreator_.getRenderer();
      this.scene = sceneCreator_.getScene();
      this.camera = sceneCreator_.getCamera();

      // add base and lego
      createBase(this.scene);

      const lego_pos = new Vector3(0, 0, 0);
      const create_lego = new CreateLego(this.scene, 2, 'r', "rc1", lego_pos);
      
      // load yumi
      let target_position = {
        gripper_l_joint: 0.0125,      // 0.0 --> 0.025    , Prismatic
        gripper_l_joint_m: 0.0125,    // 0.0 --> 0.025    , Prismatic
        gripper_r_joint: 0.0125,      // 0.0 --> 0.025    , Prismatic
        gripper_r_joint_m: 0.0125,    // 0.0 --> 0.025    , Prismatic
        yumi_joint_1_l: 0.0,          // -168.5 --> 168.5 , Revolute
        yumi_joint_1_r: 0.0,          // -168.5 --> 168.5 , Revolute
        yumi_joint_2_l: -130.0,        // -143.5 --> 43.5  , Revolute
        yumi_joint_2_r: -130.0,        // -143.5 --> 43.5  , Revolute
        yumi_joint_3_l: 30,       // -123.5 --> 80.0  , Revolute
        yumi_joint_3_r: 30,       // -123.5 --> 80.0  , Revolute
        yumi_joint_4_l: 0.0,          // -290.0 --> 290.0 , Revolute
        yumi_joint_4_r: 0.0,          // -290.0 --> 290.0 , Revolute
        yumi_joint_5_l: 40.0,         // -88.0 --> 130.0  , Revolute
        yumi_joint_5_r: 40.0,         // -88.0 --> 130.0  , Revolute
        yumi_joint_6_l: 0.0,          // -229.0 --> 229.0 , Revolute
        yumi_joint_6_r: 0.0,          // -229.0 --> 229.0 , Revolute
        yumi_joint_7_l: 135.0,          // -168.0 --> 168.0 , Revolute
        yumi_joint_7_r: -135.0           // -168.0 --> 168.0 , Revolute
      };

      const LMR_ = new LoadMoveRobot(this.scene);
      LMR_.moveXYZValues('right', lego_pos);

      // TODO: add subscriber to joint_states (change to degree from radians)
      // TODO: call callback function here 
      // like https://gricad-gitlab.univ-grenoble-alpes.fr/pacbot_group/GUI_pacbot/-/blob/main/src/js/VisionInterface.js#L131
      // LMR_.moveJointValues('left', target_position);
      // add this function in the callback and pass the joint states values to this function 
      // import https://gricad-gitlab.univ-grenoble-alpes.fr/pacbot_group/GUI_pacbot/-/blob/main/src/js/ROSInterface.js
      // to project and import rosLib
      // play rosbag http://wiki.ros.org/rosbag/Commandline
      

      this.animate();
    },
      
    resetCamera() {
      this.scene.rotation.set(0, 0, 0);
      this.camera.position.set(0.1, 10, 10);
    },
      
    rotateCamera(rx, ry) {
      let new_rot_x;
      let new_rot_y;
      let new_rot_z;
      new_rot_x = this.scene.rotation.x + rx;
      new_rot_y = this.scene.rotation.y + ry;
      new_rot_z = this.scene.rotation.z;
      this.scene.rotation.set(new_rot_x, new_rot_y, new_rot_z);
    },
      
    moveCamera(dx, dz) {
      let new_pos_x = this.camera.position.x + dx;
      let new_pos_y = this.camera.position.y;
      let new_pos_z = this.camera.position.z + dz;
      this.camera.position.set(new_pos_x, new_pos_y, new_pos_z);
    },
      
    zoomCamera(away = false) {
      let new_pos_x;
      let new_pos_y;
      let new_pos_z;
      if (!away) {
        new_pos_x = this.camera.position.x;
        new_pos_y = this.camera.position.y + 2.5;
        new_pos_z = this.camera.position.z + 1.25;
        this.camera.position.set(new_pos_x, new_pos_y, new_pos_z);
      } else {
        new_pos_x = this.camera.position.x;
        new_pos_y = this.camera.position.y - 2.5;
        new_pos_z = this.camera.position.z - 1.25;
        this.camera.position.set(new_pos_x, new_pos_y, new_pos_z);
      }
    },
  },
  components: {
    SceneControls,
  },
};

</script>

<style>
@import "../style/css/ThreeScene.css";
</style>
