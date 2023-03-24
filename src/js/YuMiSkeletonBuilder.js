import {
    Vector3,
    Bone,
    Skeleton,
} from "three";

export class YuMiSkeletonBuilder {
    /**
     * @class: YuMiSkeletonBuilder, to build the skeleton of YuMi from the links/joints
     * @param {*} kinematics
     */
    constructor(links) {
      this.links = links;
    }
  
    createSkeleton = () => {
        /**
         * TODO: this function implementation.
         * Hint: https://stackoverflow.com/a/67718748
         * https://github.com/ndahn/Rocksi
         */

        var skeleton = new Skeleton();
        let root = new Bone();
        let parent = root;
        let pos = new Vector3();

        for (var i = 0; i < this.links.length; i++) {
            let link = this.links[i];
            if (link.name.includes("_r")) {
                link.getWorldPosition(pos);
                
                let bone = new Bone();
                bone.name = link.name;
                bone.robotJoint = link.name.replace("link", "joint");
                link.children.forEach(child => {
                    if (child.isMesh) {
                        bone.mesh = child;
                    }
                });
                parent.add(bone);
                parent.lookAt(pos);
                parent.updateMatrixWorld(); // crucial for worldToLocal!
                bone.position.copy(bone.worldToLocal(pos));
                skeleton.bones.push(bone);
                parent = bone;
            }
        }

        return skeleton;
        
      };
  }