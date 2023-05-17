import { AnimationClip, TextureLoader, MeshPhongMaterial, MathUtils, Vector3, Quaternion } from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import MODEL_PATH from "../assets/glb/stacy_lightweight.glb";
import MODEL_TEXTURE from "../assets/jpg/stacy.jpg";
/* following these tutorials:
   . https://tympanus.net/codrops/2019/10/14/how-to-create-an-interactive-3d-character-with-three-js/
   . https://dvic.devinci.fr/3D-interactive-avatar
*/
export class HumanModel {
  constructor(scene) {
    this.scene = scene;
    this.modelLoaded = false;
    this.model;

    // bone instances
    this.neck;
    this.head;
    this.right_shoulder;
    this.left_shoulder;
    this.right_arm;
    this.right_fore_arm;
    this.left_arm;
    this.left_fore_arm;
    this.right_hand;
    this.left_hand;
    this.right_hand_index_4;
    this.right_thumb_4;
    this.left_thumb_4;
    this.right_leg;
    this.spine_1;
    this.spine_2;
    this.spine;
    this.hips;

    this.loadModel();
  }

  loadModel() {
    return new Promise((resolve, reject)=>{

        let stacy_txt = new TextureLoader().load(MODEL_TEXTURE);

        stacy_txt.flipY = false; // we flip the texture so that its the right way up

        const stacy_mtl = new MeshPhongMaterial({
        map: stacy_txt,
        color: 0xffffff,
        skinning: true
        });

        const loader = new GLTFLoader();
        loader.load(
        MODEL_PATH,
        (gltf) => {
        
            this.model = gltf.scene;
            this.modelLoaded = true;

            this.model.traverse(o => {

                if (o.isMesh) {
                    o.castShadow = true;
                    o.receiveShadow = true;
                    o.material = stacy_mtl; 
                }

                //link to the bone an instance of the member assigned to it
                if (o.isBone && o.name === 'mixamorigNeck') {
                    this.neck = o;
                }
                else if (o.isBone && o.name === 'mixamorigHead') {
                    this.head = o;
                }
                else if (o.isBone && o.name === 'mixamorigRightShoulder') {
                    this.right_shoulder = o;
                }
                else if (o.isBone && o.name === 'mixamorigLeftShoulder') {
                    this.left_shoulder = o;
                }
                else if (o.isBone && o.name === 'mixamorigRightArm') {
                    this.right_arm = o;
                }
                else if (o.isBone && o.name === 'mixamorigRightForeArm') {
                    this.right_fore_arm = o;
                }
                else if (o.isBone && o.name === 'mixamorigLeftArm') {
                    this.left_arm = o;
                }
                else if (o.isBone && o.name === 'mixamorigLeftForeArm') {
                    this.left_fore_arm = o;
                }

                else if (o.isBone && o.name === 'mixamorigRightHand') {
                    this.right_hand = o;
                }
                else if (o.isBone && o.name === 'mixamorigLeftHand') {
                    this.left_hand = o;
                }
                else if (o.isBone && o.name === 'mixamorigRightHandIndex4') {
                    this.right_hand_index_4 = o;
                }
                else if (o.isBone && o.name === 'mixamorigRightThumb4') {
                    this.right_thumb_4 = o;
                    this.right_thumb_4.removeFromParent();
                    if(this.right_hand)
                    {
                        this.right_thumb_4.attach(this.right_hand);
                        console.log("right_thumb_4 attached to right_hand");
                    }
                
                }
                else if (o.isBone && o.name === 'mixamorigLeftThumb4') {
                    this.left_thumb_4 = o;
                    this.left_thumb_4.removeFromParent();
                    if(this.left_hand)
                    {
                        this.left_thumb_4.attach(this.right_hand);
                        console.log("left_thumb_4 attached to right_hand");
                    }

                }

                else if (o.isBone && o.name === 'mixamorigRightLeg') {
                    this.right_leg = o;
                }
                else if (o.isBone && o.name === 'mixamorigSpine1') {
                    this.spine_1 = o;
                }
                else if (o.isBone && o.name === 'mixamorigSpine2') {
                    this.spine_2 = o;
                }
                else if (o.isBone && o.name === 'mixamorigSpine') {
                    this.spine = o;
                }
                else if (o.isBone && o.name === 'mixamorigHips') {
                    this.hips = o;
                }

            });           

            // Set the models initial scale
            this.model.scale.set(13, 13, 13);
            this.model.rotation.y = -135;
            this.model.position.z = 9;
            this.model.position.y = -13;
    

            this.scene.add(this.model);
            resolve(this.model)
        },
        undefined, // We don't need this function
        function(error) {
            console.error(error);
            reject();
        }
        );
    })
  }

  async waitForModel() {
    /***********************************************************************
     * @function: Wait till human model is loaded to perform other functions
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

  moveJoint = (mouse, joint, degreeLimit) => {
    this.waitForModel()
        .then(() => {

            this.left_arm.rotation.y = MathUtils.degToRad(90);
            this.left_arm.rotation.x = MathUtils.degToRad(90);
            this.left_arm.rotation.z = MathUtils.degToRad(90);
            console.log('Human moved successfully.');
        })
        .catch((error) => {
          console.error('Error moving human:', error);
        });
  }

  // TODO: check where to put the update function to update the movement of the limbs
  update_data(body_pose) {
    this.waitForModel()
        .then(() => {
            this.body_pose = body_pose;
        
            if (this.neck) {
                // this.poseAngles(this.neck);
            }

            if (this.right_arm) {
                this.poseAngles(this.right_arm);
            }
            if (this.right_fore_arm) {
                this.poseAngles(this.right_fore_arm);
            }
            if (this.left_arm) {
                this.poseAngles(this.left_arm);
            }
            if (this.left_fore_arm) {
                this.poseAngles(this.left_fore_arm);
            }
            if (this.right_hand) {
                this.poseAngles(this.right_hand);
            }
            if (this.left_hand) {
                this.poseAngles(this.left_hand);
            }
            console.log('Human moved successfully.');
        })
        .catch((error) => {
          console.error('Error moving human:', error);
        });
    }

    poseAngles(joint) {
        /***********************************************************************
         * @function: poseAngles, checks that body_bose contains coordinates
         * defines the pose points tht correspond to the skeleton's joints
         * ---
         * Parameters:
         * @param: joint
         ***********************************************************************/
        if (this.body_pose.length == 0) return;
        //TODO: check how to get x, y, z values 
        const pose_left_shoulder = new Vector3(this.body_pose[11].slice(0, 3)[0], -this.body_pose[11].slice(0, 3)[1], -this.body_pose[11].slice(0, 3)[2]);
        const pose_right_shoulder = new Vector3(this.body_pose[12].slice(0, 3)[0], -this.body_pose[12].slice(0, 3)[1], -this.body_pose[12].slice(0, 3)[2]);
        const pose_left_elbow = new Vector3(this.body_pose[13].slice(0, 3)[0], -this.body_pose[13].slice(0, 3)[1], -this.body_pose[13].slice(0, 3)[2]);
        const pose_right_elbow = new Vector3(this.body_pose[14].slice(0, 3)[0], -this.body_pose[14].slice(0, 3)[1], -this.body_pose[14].slice(0, 3)[2]);
        const pose_left_hand = new Vector3(this.body_pose[15].slice(0, 3)[0], -this.body_pose[15].slice(0, 3)[1], -this.body_pose[15].slice(0, 3)[2]);
        const pose_right_hand = new Vector3(this.body_pose[16].slice(0, 3)[0], -this.body_pose[16].slice(0, 3)[1], -this.body_pose[16].slice(0, 3)[2]);
        const pose_left_hand_thumb_4 = new Vector3(this.body_pose[21].slice(0, 3)[0], -this.body_pose[21].slice(0, 3)[1], -this.body_pose[21].slice(0, 3)[2]);
        const pose_right_hand_thumb_4 = new Vector3(this.body_pose[22].slice(0, 3)[0], -this.body_pose[22].slice(0, 3)[1], -this.body_pose[22].slice(0, 3)[2]);
        const pose_left_hip = new Vector3(this.body_pose[23].slice(0, 3)[0], -this.body_pose[23].slice(0, 3)[1], -this.body_pose[23].slice(0, 3)[2]);
        const pose_right_hip = new Vector3(this.body_pose[24].slice(0, 3)[0], -this.body_pose[24].slice(0, 3)[1], -this.body_pose[24].slice(0, 3)[2]);
       
        const pose_hips = ((new Vector3).copy(pose_left_hip)).add(pose_right_hip).multiplyScalar(0.5); 
        const pose_spine_2 = ((new Vector3).copy(pose_right_shoulder)).add(pose_left_shoulder).multiplyScalar(0.5); //.multiplyScalar(0.728);
       
        var point_parent;
        var point_articulation;
        var point_child;
        if (joint == this.neck) {
            point_parent = pose_hips;
            point_articulation = pose_spine_2;
            var point_arm = pose_right_elbow;
  
            const vec_parent = (new Vector3).subVectors(point_articulation, point_parent).multiplyScalar(0.375);
            const vec_bone = (new Vector3).subVectors(point_arm, point_articulation);
  
            this.setJointAnglesFromVects(joint, vec_bone, vec_parent);
        }
        else if (joint == this.right_arm) {
            point_parent = pose_spine_2;
            point_articulation = pose_right_shoulder;
            point_child = pose_right_elbow;
        }
       
        else if (joint == this.left_arm) {
            point_parent = pose_spine_2;
            point_articulation = pose_left_shoulder;
            point_child = pose_left_elbow;
        }
        else if (joint == this.right_fore_arm) {
            point_parent = pose_right_shoulder;
            point_articulation = pose_right_elbow;
            point_child = pose_right_hand;
        }
        else if (joint == this.left_fore_arm) {
            point_parent = pose_left_shoulder;
            point_articulation = pose_left_elbow;
            point_child = pose_left_hand;
        }
        else if (joint == this.right_hand) {
            point_parent = pose_right_elbow;
            point_articulation = pose_right_hand;
            point_child = pose_right_hand_thumb_4;
        }
        else if (joint == this.left_hand) {
            point_parent = pose_left_elbow;
            point_articulation = pose_left_hand;
            point_child = pose_left_hand_thumb_4;
        }
        const vec_parent = (new Vector3).subVectors(point_articulation, point_parent);
        const vec_bone = (new Vector3).subVectors(point_child, point_articulation);
        this.setJointAnglesFromVects(joint, vec_parent, vec_bone);
    }

    setJointAnglesFromVects(joint, vec_parent_world, vec_child_world){
        /***********************************************************************
         * @function: setJointAnglesFromVects, convert these the vectors into the 
         * reference system of the bone to be rotated to apply the desired rotation
         * ---
         * Parameters:
         * @param: joint
         * @param: vec_parent_world, vector, the "real" parent vector of reference
         * @param: vec_child_world vector, the "real" child vector that rotates
         ***********************************************************************/
        const vec_child_local = joint.parent.clone().worldToLocal(vec_child_world.clone());
        const vec_parent_local = joint.parent.clone().worldToLocal(vec_parent_world.clone());
        var quat_pose_rot = new Quaternion();
        quat_pose_rot.setFromUnitVectors(vec_parent_local.clone().normalize(), vec_child_local.clone().normalize());
        joint.quaternion.rotateTowards(quat_pose_rot.clone(), 0.05);
    }
}
