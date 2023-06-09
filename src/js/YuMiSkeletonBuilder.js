import {
    Vector3,
    Bone,
    Skeleton,
} from "three";
// This function was not fully implemented
export class YuMiSkeletonBuilder {
    /**
     * @class: YuMiSkeletonBuilder, to build the skeleton of YuMi from the links/joints
     * @param {*} links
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

        let parent = new Bone();
        let pos = new Vector3();
        let bones = [];

        for (let i = 0; i < this.links.length; i++) {
            let link = this.links[i];
            
            if (link.name.includes("_r")) {
                link.getWorldPosition(pos);
                // console.log(link.name, pos);
                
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
                console.log(link.name, bone.position);
                bones.push(bone);
                parent = bone;
                // if (link.name.includes("2")) 
                //     break;
            } 
        }
        
        return new Skeleton(bones);
        
      };
  }