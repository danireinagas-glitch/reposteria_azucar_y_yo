document.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('champana-3d-stage');
    const canvas = document.getElementById('champana-3d-canvas');

    if (!stage || !canvas) return;

    if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader !== 'function') {
        console.error('No se pudo iniciar la champaña 3D: Three.js o GLTFLoader no están disponibles.');
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 1.25, 4.2);
    camera.lookAt(0, 1.25, 0);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    scene.add(new THREE.AmbientLight(0xfff3ff, 1.0));

    const keyLight = new THREE.DirectionalLight(0xffe4c2, 2.2);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd6b5ff, 0.9);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
    rimLight.position.set(0, 4, -4);
    scene.add(rimLight);

    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const bottleTiltGroup = new THREE.Group();
    scene.add(bottleTiltGroup);

    const bottleSpinGroup = new THREE.Group();
    bottleTiltGroup.add(bottleSpinGroup);

    const standMaterial = new THREE.MeshStandardMaterial({
        color: 0x56306c,
        metalness: 0.1,
        roughness: 0.5
    });
    const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.56, 0.08, 48),
        standMaterial
    );
    stand.position.y = -0.04;
    turntableGroup.add(stand);

    const trim = new THREE.Mesh(
        new THREE.TorusGeometry(0.51, 0.012, 8, 48),
        new THREE.MeshStandardMaterial({
            color: 0xc5a46d,
            metalness: 0.7,
            roughness: 0.32
        })
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.035;
    turntableGroup.add(trim);

    const resizeRenderer = () => {
        const bounds = canvas.getBoundingClientRect();
        const width = Math.max(1, Math.round(bounds.width));
        const height = Math.max(1, Math.round(bounds.height));

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
    };

    resizeRenderer();
    window.addEventListener('resize', resizeRenderer, { passive: true });

    const loader = new THREE.GLTFLoader();
    loader.load(stage.dataset.modelUrl, (gltf) => {
        const model = gltf.scene;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);

        let bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const modelHeight = window.innerWidth >= 1200 ? 2.7 : 2.55;
        model.scale.setScalar(modelHeight / size.y);
        model.updateMatrixWorld(true);

        bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.y -= bounds.min.y;
        model.position.z -= center.z;
        model.traverse((part) => {
            if (!part.isMesh) return;

            const materials = Array.isArray(part.material) ? part.material : [part.material];
            materials.forEach((material) => {
                if (!material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) return;
                material.metalness = 0.08;
                material.roughness = 0.4;
                material.needsUpdate = true;
            });
        });
        bottleSpinGroup.add(model);

        const clock = new THREE.Clock();
        const animate = () => {
            const elapsed = clock.getElapsedTime();
            turntableGroup.rotation.y = elapsed * 0.24;
            bottleTiltGroup.rotation.z = -0.12;
            bottleSpinGroup.rotation.y = elapsed * 0.24;
            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        };

        animate();
    }, undefined, (error) => {
        console.error(`No se pudo cargar el modelo 3D de champaña: ${stage.dataset.modelUrl}`, error);
    });
});
