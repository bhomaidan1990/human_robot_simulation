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
      // this.iface = new ROSInterface();
      this.old_model_lego_map = "";
      this.old_model_robot = ""

      // add base and lego
      createBase(this.scene);

      // subscribe to lego map to set the legos on map and call callback function
      // this.iface.subscriber('/lego_map', 'std_msgs/String', this.legoMapIface);

      this.LMR_ = new LoadMoveRobot(this.scene);
      this.HM_ = new HumanModel(this.scene);


      let msg = {
              "0": [
                -0.13502094149589539,
                -0.5298723578453064,
                -0.3601696193218231
              ],
              "1": [
                -0.11206719279289246,
                -0.5575101971626282,
                -0.36052200198173523
              ],
              "2": [
                -0.11190687119960785,
                -0.5571405291557312,
                -0.3491936922073364
              ],
              "3": [
                -0.11383882164955139,
                -0.5576302409172058,
                -0.35381630063056946
              ],
              "4": [
                -0.1403961330652237,
                -0.5647369027137756,
                -0.3637339174747467
              ],
              "5": [
                -0.13596181571483612,
                -0.5632744431495667,
                -0.3791849911212921
              ],
              "6": [
                -0.1344965249300003,
                -0.5531706809997559,
                -0.35878899693489075
              ],
              "7": [
                -0.021652916446328163,
                -0.5492578744888306,
                -0.2908100485801697
              ],
              "8": [
                -0.15527939796447754,
                -0.4983569085597992,
                -0.2498045712709427
              ],
              "9": [
                -0.08309600502252579,
                -0.522367000579834,
                -0.3248516619205475
              ],
              "10": [
                -0.11805052310228348,
                -0.48689383268356323,
                -0.3392861485481262
              ],
              "11": [
                0.12497132271528244,
                -0.4029211103916168,
                -0.15815171599388123
              ],
              "12": [
                -0.1905948966741562,
                -0.42937150597572327,
                -0.09420965611934662
              ],
              "13": [
                0.3336416184902191,
                -0.2820504307746887,
                -0.2076004296541214
              ],
              "14": [
                -0.30402228236198425,
                -0.19826394319534302,
                -0.20432744920253754
              ],
              "15": [
                0.3476267457008362,
                -0.13503552973270416,
                -0.2558378577232361
              ],
              "16": [
                -0.23263482749462128,
                -0.11333394795656204,
                -0.3763791024684906
              ],
              "17": [
                0.34618279337882996,
                -0.09707873314619064,
                -0.2768014073371887
              ],
              "18": [
                -0.17774628102779388,
                -0.10163658857345581,
                -0.4336944818496704
              ],
              "19": [
                0.2821950614452362,
                -0.10609791427850723,
                -0.2798580527305603
              ],
              "20": [
                -0.1130603477358818,
                -0.15076875686645508,
                -0.4347047805786133
              ],
              "21": [
                0.33067113161087036,
                -0.11306937783956528,
                -0.2632044553756714
              ],
              "22": [
                -0.19798944890499115,
                -0.12474416941404343,
                -0.3890250325202942
              ],
              "23": [
                0.10245256125926971,
                -0.000395981187466532,
                0.03203617408871651
              ],
              "24": [
                -0.09916651993989944,
                -0.007298230193555355,
                -0.030979467555880547
              ],
              "25": [
                0.1354968398809433,
                0.37778088450431824,
                -0.07114116102457047
              ],
              "26": [
                -0.13371747732162476,
                0.23459124565124512,
                -0.1325065642595291
              ],
              "27": [
                0.14236459136009216,
                0.7171248197555542,
                0.02307669073343277
              ],
              "28": [
                -0.10130259394645691,
                0.6110690832138062,
                0.06459259986877441
              ],
              "29": [
                0.12301567196846008,
                0.7511219382286072,
                0.03943788260221481
              ],
              "30": [
                -0.09323964267969131,
                0.6374322772026062,
                0.04532476142048836
              ],
              "31": [
                0.09784308820962906,
                0.7723464965820312,
                -0.02539241686463356
              ],
              "32": [
                -0.09087871015071869,
                0.6752662658691406,
                0.0013295013923197985
              ]
            }

      this.HM_.update_data(msg);

      // HM_.moveJoint({ x: 500, y: 500 }, HM_.left_arm, 180);

      // subscribe to joint_states and call callback function
      // this.iface.subscriber('/yumi/rws/joint_states', 'sensor_msgs/JointState', this.robotJointsIface);

      // subscribe to move human based on joints from ROS 
      // this.iface.subscriber('/pose', 'std_msgs/String', this.humanJointsIface);

      this.animate();
    },

    robotJointsIface(msg) {
      /***********************************************************************
       * @function: Callback function to get rosbag data of robot joint and 
       * move accordingly
       ***********************************************************************/
      // TODO: check if angles of the joint are correct (if the robot is moving naturally)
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
          target_position[name] = msg.position[i] * (180 / Math.PI); //change angles from radians to degrees
        }
      }
      if (this.old_model_robot){
        this.LMR_.moveJointValues('both', target_position);
      }
    },

    humanJointsIface(msg) {
      /***********************************************************************
       * @function: Callback function to get rosbag data of human joint and 
       * update data accordingly
       ***********************************************************************/
      const msg_obj = JSON.parse(msg);
      this.HM_.update_data(msg_obj);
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
