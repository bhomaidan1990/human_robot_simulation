<template>
  <div id="container"></div>
  <SceneControls
    @rotate-cam="rotateCamera"
    @reset-cam="resetCamera"
    @zoom-cam="zoomCamera"
  />
</template>

<script lang="js">

import { Vector3, Group } from "three";
import { update } from "@tweenjs/tween.js";
import SceneCreator from "../js/SceneCreator.js";
import SceneControls from "../components/SceneControls.vue";
import CreateLego from "../js/LegoCreator.js";
import { createBase } from "../js/ModelCreator.js";
import { LoadMoveRobot } from "../js/YumiMotionHandler.js";
import { store } from "../js/store";
import { ROSInterface } from "../js/ROSInterface.js";
import { HumanModel } from "../js/HumanModel.js";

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
      this.iface = new ROSInterface();
      this.old_model_lego_map = "";
      this.old_model_robot = ""

      // add base and lego
      createBase(this.scene);
      this.iface.subscriber('/lego_map', 'std_msgs/String', this.legoMapIface);
      // const lego_pos = new Vector3(0, 0, 0);
      // const create_lego = new CreateLego(this.scene, 2, 'r', "rc1", lego_pos);
      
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

      this.LMR_ = new LoadMoveRobot(this.scene);
      const HM_ = new HumanModel(this.scene);

      // LMR_.moveJointValues('left', target_position);
      // HM_.moveJoint({ x: 500, y: 500 }, HM_.left_arm, 180);


      // TODO: add subscriber to joint_states (change to degree from radians)
      // TODO: call callback function here 
      // like https://gricad-gitlab.univ-grenoble-alpes.fr/pacbot_group/GUI_pacbot/-/blob/main/src/js/VisionInterface.js#L131
      
      // add this function in the callback and pass the joint states values to this function 
      // import https://gricad-gitlab.univ-grenoble-alpes.fr/pacbot_group/GUI_pacbot/-/blob/main/src/js/ROSInterface.js
      // to project and import rosLib
      // play rosbag http://wiki.ros.org/rosbag/Commandline


      // subscribe to move robot based on joints from ROS bagfile
        // subscriber to joint_states and call callback function
        this.iface.subscriber('/yumi/rws/joint_states', 'sensor_msgs/JointState', this.robotJointsIface);

      // subscribe to move human based on joints from ROS 
      //   this.iface.subscriber('/pose', 'std_msgs/String', HM_, this.humanJointsIface);

      this.animate();
    },

    robotJointsIface(msg) {
      /***********************************************************************
       * @function: Callback function to get rosbag data of robot joint and 
       * move accordingly
       ***********************************************************************/
      // if (this.old_model_robot.localeCompare(msg) !== 0) {
      //   this.old_model_robot = msg;
        // console.log(this.old_model_robot);
        // const msg_obj = JSON.parse(msg);
        console.log(msg);

        let target_position = {};
        this.old_model_robot = false;
        for (let i = 0; i < msg.name.length; i++) { 
          let name = "";
          if (msg.name[i].match(/\d+/) != null){
            this.old_model_robot = true;
            let num = parseInt(msg.name[i].match(/\d+/)[0]);
            if (msg.name[i].includes('robr')){
              name = 'yumi_joint_'+num+'_r';
            } else{
              name = 'yumi_joint_'+num+'_l';
            }
            target_position[name] = msg.position[i] * (180 / Math.PI);
          }
        }
        if (this.old_model_robot){
          console.log(target_position)
          this.LMR_.moveJointValues('both', target_position);

        }
        // for (let joint in msg_obj) {
        //   // convert from radians to degrees
        //   target_position[joint] = msg_obj[joint] * (180 / Math.PI);
        // }
      // }

    },

    humanJointsIface(msg, HM_) {
      /***********************************************************************
       * @function: Callback function to get rosbag data of human joint and 
       * update data accordingly
       ***********************************************************************/
      const msg_obj = JSON.parse(msg);
      HM_.update_data(msg_obj);
    },

    legoMapIface(msg) {
      /***********************************************************************
       * @function: Callback function to get rosbag data of lego map
       ***********************************************************************/
      if (this.old_model_lego_map.localeCompare(msg) !== 0) {
          this.old_model_lego_map = msg;
          this.scene.remove(this.assembly);
          this.assembly = new Group();
          this.assembly.name = "assembly";

          const msg_obj = JSON.parse(msg);
          // console.log(msg_obj);
          for (let lego in msg_obj) {

              if (msg_obj[lego]) {
                  let lego_id = lego;
                  let size = msg_obj[lego].length;
                  let p_xx_yy = msg_obj[lego][0].split("_");
                  let x = Number(p_xx_yy[1]);
                  let y = Number(p_xx_yy[2]);
                  let z = msg_obj[lego][size - 1] - 1;
                  let c = lego[0];
                  
                  let rot = false;
                  if (size === 4) {
                      z = msg_obj[lego][size - 2] - 1;
                      rot = msg_obj[lego][size - 1];
                  }
                  let lego_pos = new Vector3(x, y, z);
                  new CreateLego(this.assembly, size, c, lego_id, lego_pos, rot)
              }
          }
          this.scene.add(this.assembly);
      }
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
