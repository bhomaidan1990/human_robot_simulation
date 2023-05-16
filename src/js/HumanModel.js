import { AnimationClip, TextureLoader, MeshPhongMaterial, MathUtils, Vector3 } from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import MODEL_PATH from "../assets/glb/stacy_lightweight.glb";
import MODEL_TEXTURE from "../assets/jpg/stacy.jpg";
/* following this tutorial:
    https://tympanus.net/codrops/2019/10/14/how-to-create-an-interactive-3d-character-with-three-js/
*/
export class HumanModel {
  constructor(scene) {
    this.scene = scene;
    this.modelLoaded = false;
    this.model;
    this.leftArm;
    this.waist;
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
        // A lot is going to happen here
        
            this.model = gltf.scene;
            this.modelLoaded = true;
            let fileAnimations = gltf.animations;
            this.model.traverse(o => {
            // if (o.isBone) {
            //   console.log(o.name);
            // }
            
            if (o.isBone && o.name === 'mixamorigLeftArm') { 
                this.leftArm = o;
            }
            if (o.isBone && o.name === 'mixamorigSpine') { 
                this.waist = o;
            }
            if (o.isMesh) {
                o.castShadow = true;
                o.receiveShadow = true;
                o.material = stacy_mtl; // Add this line
            }
            });
            let idleAnim = AnimationClip.findByName(fileAnimations, 'idle');
            
            
            idleAnim.tracks = idleAnim.tracks.filter(obj => 
            !obj.name.includes("mixamorigLeftArm.") 
            && !obj.name.includes("mixamorigSpine.")
            )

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
    if (this.model) {

      this.leftArm.rotation.y = MathUtils.degToRad(90);
      this.leftArm.rotation.x = MathUtils.degToRad(90);
      this.leftArm.rotation.z = MathUtils.degToRad(90);

    }
  }

  // getMousePos = (e) => {
  //   return { x: e.clientX, y: e.clientY };
  // }

  getMouseDegrees = (x, y, degreeLimit) => {
    let dx = 0,
        dy = 0,
        xdiff,
        xPercentage,
        ydiff,
        yPercentage;
  
    let w = { x: window.innerWidth, y: window.innerHeight };
  
    // Left (Rotates neck left between 0 and -degreeLimit)
    
     // 1. If cursor is in the left half of screen
    if (x <= w.x / 2) {
      // 2. Get the difference between middle of screen and cursor position
      xdiff = w.x / 2 - x;  
      // 3. Find the percentage of that difference (percentage toward edge of screen)
      xPercentage = (xdiff / (w.x / 2)) * 100;
      // 4. Convert that to a percentage of the maximum rotation we allow for the neck
      dx = ((degreeLimit * xPercentage) / 100) * -1; }
  // Right (Rotates neck right between 0 and degreeLimit)
    if (x >= w.x / 2) {
      xdiff = x - w.x / 2;
      xPercentage = (xdiff / (w.x / 2)) * 100;
      dx = (degreeLimit * xPercentage) / 100;
    }
    // Up (Rotates neck up between 0 and -degreeLimit)
    if (y <= w.y / 2) {
      ydiff = w.y / 2 - y;
      yPercentage = (ydiff / (w.y / 2)) * 100;
      // Note that I cut degreeLimit in half when she looks up
      dy = (((degreeLimit * 0.5) * yPercentage) / 100) * -1;
      }
    
    // Down (Rotates neck down between 0 and degreeLimit)
    if (y >= w.y / 2) {
      ydiff = y - w.y / 2;
      yPercentage = (ydiff / (w.y / 2)) * 100;
      dy = (degreeLimit * yPercentage) / 100;
    }
    return { x: dx, y: dy };
  }
}
