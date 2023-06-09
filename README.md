# Human Robot Simulation

---

## To use this repo:

### 0. Clone this repo
```sh
git clone https://gricad-gitlab.univ-grenoble-alpes.fr/ter_stages/human_robot_simulation.git
```

### 1. Install necessary Packages:
```sh
npm i
```

### 2. Build
```sh
npm run build
```

### 3. Run the server
```sh
npm run serve
```

### 5. Open the browser to the following ip/port
> [localhost](http://127.0.0.1:3000)

## To bridge between the simulation on the PC and Pose Detection Script on the Jetson Nano:

### 1. SSH the Jetson Nano from the PC on the network
```
ssh 129.88.65.169
```
### 2. On the SSH terminal
``` 
export ROS_MASTER_URI=http://129.88.65.121:11311/
```
```
export ROS_IP=129.88.65.169
```
However, the exports are added in the .bashrc script for the Jetson Nano, so no need to redo them.
To remove these lines from bashrc, do `subl ~/.bashrc` then comment out the above lines.
### 3. On a PC terminal
```
export ROS_MASTER_URI=http://129.88.65.121:11311/
```
```
export ROS_IP=129.88.65.121
```
```
roscore
```
### 4. On SSH terminal
```
cd farah_catkin_ws/
```
```
. devel/setup.bash
```
```
rosrun rgbd_pose_detection hpd3d.py
```
### 5. To run the simulation
```
roslaunch rosbridge_server rosbridge_websocket.launch
```
```
cd this_repo_location/      #on the PC it is in farah_ws/human_robot_simulation
```
```
npm run serve
```
Open simulation in browser at [localhost](http://127.0.0.1:3000)

### 6. To play rosbag
```
cd farah_ws/human_robot_simulation/rosbag
```
```
rosbag play yumi_joints_legos.bag
```

## Useful Links

- [ABB ThreeJS TweenJS Demo](https://threejs.org/examples/#webgl_loader_collada_kinematics)
- [ABB ThreeJS TweenJS Code](https://github.com/mrdoob/three.js/blob/master/examples/webgl_loader_collada_kinematics.html)
- A simple example about the robot modelling video [1](https://www.youtube.com/watch?v=c2uEWyo6dc4), [2](https://www.youtube.com/watch?v=tSry9HfZKh8) and code [1](https://github.com/glumb/robot-gui), [2](https://github.com/glumb/kinematics).
- [TWEEN.JS](https://github.com/tweenjs/tween.js)
