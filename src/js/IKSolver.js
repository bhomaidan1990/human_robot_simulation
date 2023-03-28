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

export class IKSolver {
    /**
     * @class: IKSolver, to pass the xyz position + the kinematics and then to obtain the corresponding joint values
     * @param {*} scene
     * @param {*} skeleton
     */
    constructor(scene, skeleton) {
        this.scene = scene;
        this.skeleton = skeleton;
      /**
       * TODO: to fix solver parameters
       */
      this.solve();
    }
  
    // solve = (xyz_pos) => {
    solve = () => {
      /**
       * TODO: this function implementation.
       * https://threejs.org/docs/#examples/en/animations/CCDIKSolver
       * https://github.com/mrdoob/three.js/blob/dev/docs/scenes/ccdiksolver-browser.html
       */
      
        // Find the skinned mesh corresponding to the end effector
        var bones = this.skeleton.bones;
        console.log(bones)
        var meshes = [];

        // create skinned mesh for every mesh of every bone
        bones.forEach(bone => {
            let mesh = new SkinnedMesh(bone.mesh.geometry, bone.mesh.material);
            // mesh.add(bone);
            // mesh.bind(this.skeleton);
            meshes.push(mesh);
        });
  
        meshes[0].add(bones[0]); // "root" bone
        meshes[0].bind(this.skeleton);
  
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
              { index: 0 }, // "yumi_link_1_r"
            ], 
          },
        ];
  
        // var iksolver = new CCDIKSolver(meshes[0], iks);
        console.log(meshes[0]);
        // this.iksolver = new CCDIKSolver(meshes[0]);
  
        // const ccdikhelper = new CCDIKHelper(meshes[0], iks, 0.25);
        // this.scene.add(ccdikhelper);
  

        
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


      // return iksolver;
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