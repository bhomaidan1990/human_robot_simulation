import * as THREE from 'three';
import { ColladaLoader } from "three/examples/jsm/loaders/ColladaLoader.js";
import yumi_path from "../assets/dae/yumi.dae";
import { Tween, Easing, update } from "@tweenjs/tween.js";

let container;

let camera, scene, renderer;
let particleLight;
let dae;

let kinematics;
let kinematicsTween;
const tweenParameters = {};

const loader = new ColladaLoader();
loader.load( yumi_path, function ( collada ) {

	dae = collada.scene;

	dae.traverse( function ( child ) {

		if ( child.isMesh ) {

			// model does not have normals
			child.material.flatShading = true;

		}

	} );

	dae.scale.x = dae.scale.y = dae.scale.z = 10.0;
	dae.updateMatrix();

	kinematics = collada.kinematics;

	init();
	animate();

} );

function init() {

	container = document.createElement( 'div' );
	document.body.appendChild( container );

	camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 1, 2000 );
	camera.position.set( 2, 2, 3 );

	scene = new THREE.Scene();

	// Grid

	const grid = new THREE.GridHelper( 20, 20, 0x888888, 0x444444 );
	scene.add( grid );

	// Add the COLLADA

	scene.add( dae );

	particleLight = new THREE.Mesh( new THREE.SphereGeometry( 4, 8, 8 ), new THREE.MeshBasicMaterial( { color: 0xffffff } ) );
	scene.add( particleLight );

	// Lights

	const light = new THREE.HemisphereLight( 0xffeeee, 0x111122 );
	scene.add( light );

	const pointLight = new THREE.PointLight( 0xffffff, 0.3 );
	particleLight.add( pointLight );

	renderer = new THREE.WebGLRenderer();
	renderer.outputEncoding = THREE.sRGBEncoding;
	renderer.setPixelRatio( window.devicePixelRatio );
	renderer.setSize( window.innerWidth, window.innerHeight );
	container.appendChild( renderer.domElement );

	setupTween();

	//

	window.addEventListener( 'resize', onWindowResize );

}

function setupTween() {

	const duration = THREE.MathUtils.randInt( 1000, 5000 );

	const target = {};

	for ( const prop in kinematics.joints ) {

		if ( prop in kinematics.joints ) {

			if ( ! kinematics.joints[ prop ].static ) {

				const joint = kinematics.joints[ prop ];

				const old = tweenParameters[ prop ];

				const position = old ? old : joint.zeroPosition;

				tweenParameters[ prop ] = position;

				target[ prop ] = THREE.MathUtils.randInt( joint.limits.min, joint.limits.max );

			}

		}

	}

	kinematicsTween = new Tween( tweenParameters ).to( target, duration ).easing( Easing.Quadratic.Out );

	kinematicsTween.onUpdate( function ( object ) {

		for ( const prop in kinematics.joints ) {

			if ( prop in kinematics.joints ) {

				if ( ! kinematics.joints[ prop ].static ) {

					kinematics.setJointValue( prop, object[ prop ] );

				}

			}

		}

	} );

	kinematicsTween.start();

	setTimeout( setupTween, duration );

}

function onWindowResize() {

	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();

	renderer.setSize( window.innerWidth, window.innerHeight );

}

//

function animate() {

	requestAnimationFrame( animate );

	render();
	update();

}

function render() {

	const timer = Date.now() * 0.0001;

	camera.position.x = Math.cos( timer ) * 20;
	camera.position.y = 10;
	camera.position.z = Math.sin( timer ) * 20;

	camera.lookAt( 0, 5, 0 );

	particleLight.position.x = Math.sin( timer * 4 ) * 3009;
	particleLight.position.y = Math.cos( timer * 5 ) * 4000;
	particleLight.position.z = Math.cos( timer * 4 ) * 3009;

	renderer.render( scene, camera );

}
