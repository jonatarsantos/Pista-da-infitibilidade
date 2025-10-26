// game.js — Mobius HotWheels Solo (∞ Track)
// Importante: Inclua THREE.js na página antes deste script

importOrAttach();

function importOrAttach(){
    main();
}

function main(){
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff8ec);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 2000);
    camera.position.set(0, 15, 50);
    camera.lookAt(0,0,0);

    const renderer = new THREE.WebGLRenderer({ antialias:true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    // Luzes
    const amb = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(amb);

    const sun = new THREE.DirectionalLight(0xfff1c7, 1.0);
    sun.position.set(30,60,10);
    sun.castShadow = true;
    sun.shadow.bias = -0.001;
    sun.shadow.mapSize.set(2048,2048);
    scene.add(sun);

    // Chão
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(600,600),
        new THREE.MeshStandardMaterial({ color: 0xfff6e6 })
    );
    ground.rotation.x = -Math.PI/2;
    ground.position.y = -5;
    scene.add(ground);

    // Textura da pista
    const loader = new THREE.TextureLoader();
    const asphaltURL = 'https://i.ibb.co/z79Q44C/asphalt.jpg';
    const asphalt = loader.load(asphaltURL, tex => {
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(6, 90); // pista 3x maior
    });

    // Parâmetros
    const halfWidth = 1.8;
    const radialSegments = 600; // mais segmentos para pista maior
    const widthSegments = 32;

    // Função do infinito
    function mobiusPos(u, v, target){
        const scale = 20;
        const x = scale * Math.sin(u)/(1 + Math.pow(Math.cos(u),2));
        const z = scale * Math.sin(u)*Math.cos(u)/(1 + Math.pow(Math.cos(u),2));
        const y = v;
        target.set(x, y, z);
    }

    // Geometria da pista
    const pos = [], nor = [], uv = [], indices = [];
    for(let i=0;i<=radialSegments;i++){
        const u = (i/radialSegments)*Math.PI*2*3; // 3x comprimento
        for(let j=0;j<=widthSegments;j++){
            const v = -halfWidth + (j/widthSegments)*(halfWidth*2);
            const p = new THREE.Vector3();
            mobiusPos(u,v,p);
            pos.push(p.x,p.y,p.z);

            const eps = 0.0001;
            const pU = new THREE.Vector3(), pV = new THREE.Vector3();
            mobiusPos(u+eps,v,pU);
            mobiusPos(u,v+eps,pV);
            const tangentU = pU.clone().sub(p);
            const tangentV = pV.clone().sub(p);
            const normal = tangentU.clone().cross(tangentV).normalize();
            nor.push(normal.x,normal.y,normal.z);

            uv.push(i/radialSegments,j/widthSegments);
        }
    }

    for(let i=0;i<radialSegments;i++){
        for(let j=0;j<widthSegments;j++){
            const a=i*(widthSegments+1)+j;
            const b=(i+1)*(widthSegments+1)+j;
            const c=(i+1)*(widthSegments+1)+(j+1);
            const d=i*(widthSegments+1)+(j+1);
            indices.push(a,b,d);
            indices.push(b,c,d);
        }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    geo.computeBoundingSphere();

    const trackMat = new THREE.MeshStandardMaterial({
        map: asphalt,
        color: 0x333333,
        metalness:0.3,
        roughness:0.6,
        side:THREE.DoubleSide
    });
    const track = new THREE.Mesh(geo, trackMat);
    track.castShadow=true;
    track.receiveShadow=true;
    scene.add(track);

    // Bordas
    const edgeMat = new THREE.MeshStandardMaterial({
        color:0xffa84d,
        emissive:0xff7b2b,
        emissiveIntensity:0.12,
        roughness:0.6,
        metalness:0.7,
        side:THREE.DoubleSide,
        transparent:true,
        opacity:0.95
    });
    const edge = new THREE.Mesh(geo.clone(),edgeMat);
    edge.scale.set(0.99,0.99,0.99);
    scene.add(edge);

    // Linha central
    const centerPts = [];
    const centerSegments = 800;
    for(let i=0;i<=centerSegments;i++){
        const u = (i/centerSegments)*Math.PI*2*3;
        const p = new THREE.Vector3();
        mobiusPos(u,0,p);
        centerPts.push(p.x,p.y+0.02,p.z);
    }
    const centerGeo = new THREE.BufferGeometry();
    centerGeo.setAttribute('position', new THREE.Float32BufferAttribute(centerPts,3));
    const centerMat = new THREE.LineBasicMaterial({ color:0xffffcc, linewidth:2, opacity:0.9 });
    const centerLine = new THREE.Line(centerGeo,centerMat);
    scene.add(centerLine);

    // Carro
    function criarCarro(){
        const g = new THREE.Group();
        const corEscolhida = localStorage.getItem("corCarro") || "#ff3b3b";

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.2,0.6,3.2),
            new THREE.MeshStandardMaterial({ 
                color:corEscolhida, 
                metalness:0.8, 
                roughness:0.2,
                emissive:new THREE.Color(corEscolhida),
                emissiveIntensity:0.15
            })
        );
        body.position.y=0.6;
        body.castShadow=true;
        g.add(body);

        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.0,0.45,1.0),
            new THREE.MeshStandardMaterial({
                color:0x222222,
                metalness:0.7,
                roughness:0.2,
                emissive:new THREE.Color(corEscolhida),
                emissiveIntensity:0.05
            })
        );
        cabin.position.set(0,0.95,0.1);
        g.add(cabin);

        const spoiler = new THREE.Mesh(
            new THREE.BoxGeometry(1.4,0.12,0.35),
            new THREE.MeshStandardMaterial({
                color:corEscolhida,
                metalness:0.7,
                roughness:0.18,
                emissive:new THREE.Color(corEscolhida),
                emissiveIntensity:0.12
            })
        );
        spoiler.position.set(0,0.82,-1.2);
        g.add(spoiler);

        const wheelGeo = new THREE.CylinderGeometry(0.36,0.36,0.36,18);
        const wheelMat = new THREE.MeshStandardMaterial({color:0x111111, metalness:0.3, roughness:0.5});
        function addWheel(x,z){
            const w = new THREE.Mesh(wheelGeo,wheelMat);
            w.rotation.z=Math.PI/2;
            w.position.set(x,0.25,z);
            w.castShadow=true;
            g.add(w);
        }
        addWheel(-0.95,1.15);
        addWheel(0.95,1.15);
        addWheel(-0.95,-1.15);
        addWheel(0.95,-1.15);

        return g;
    }

    const car = criarCarro();
    scene.add(car);

    // Jogabilidade
    let uPos=0.0, vPos=0.0, speed=0.0;
    const MAX_SPEED=0.018, ACC=0.00036, BRAKE=0.0008, FRICTION=0.995, LATERAL_SPEED=0.035;
    let laps=0, prevU=uPos;
    const keys = {};
    window.addEventListener('keydown', e => keys[e.code]=true);
    window.addEventListener('keyup', e => keys[e.code]=false);

    function sample(u,v){
        const target = new THREE.Vector3();
        mobiusPos(u,v,target);
        const du=0.0001, dv=0.0001;
        const pU = new THREE.Vector3(), pV = new THREE.Vector3();
        mobiusPos(u+du,v,pU);
        mobiusPos(u,v+dv,pV);
        const tangent = pU.clone().sub(target).normalize();
        const lateral = pV.clone().sub(target).normalize();
        return { pos:target, tangent, lateral };
    }

    function placeCar(){
        const s = sample(uPos,vPos);
        car.position.copy(s.pos);
        car.position.y+=0.12;
        const ahead = sample(uPos+0.02,vPos);
        const up = s.lateral.clone().cross(s.tangent).normalize();
        const m = new THREE.Matrix4();
        const zAxis = s.tangent.clone().normalize();
        const yAxis = up.clone().normalize();
        const xAxis = new THREE.Vector3().crossVectors(yAxis,zAxis).normalize();
        m.makeBasis(xAxis,yAxis,zAxis);
        car.quaternion.setFromRotationMatrix(m);
    }
    placeCar();

    // Linha de chegada
    const finishLineMat = new THREE.MeshBasicMaterial({ color:0xffffff, side:THREE.DoubleSide });
    const finishLineGeo = new THREE.PlaneGeometry(halfWidth*2,0.05);
    const finishLine = new THREE.Mesh(finishLineGeo, finishLineMat);
    const finishPos = new THREE.Vector3();
    mobiusPos(0,0,finishPos);
    finishLine.position.copy(finishPos);
    finishLine.position.y += 0.02;
    finishLine.rotation.x = -Math.PI/2;
    scene.add(finishLine);

    function updateHUD(){}

    let last = performance.now();
    function loop(){
        const now = performance.now();
        const dt = Math.min((now-last)/16.666,4.0);
        last=now;

        // Controles
        if(keys['ArrowUp']) speed += ACC*dt;
        else speed -= BRAKE*dt*0.6;
        if(keys['ArrowDown']) speed -= BRAKE*dt;
        if(keys['ArrowLeft']) vPos -= LATERAL_SPEED*dt;
        if(keys['ArrowRight']) vPos += LATERAL_SPEED*dt;
        vPos = Math.max(-halfWidth+0.08, Math.min(halfWidth-0.08,vPos));
        speed *= FRICTION;
        speed = Math.max(-0.01, Math.min(MAX_SPEED,speed));

        uPos = (uPos + speed*1.8*dt) % (Math.PI*6); // 3x comprimento

        // Checagem linha de chegada
        if(prevU > Math.PI*5.9 && uPos < Math.PI*0.1 && speed>0.0005){
            const nome = localStorage.getItem("nomeJogador") || "Player";
            const tempo = performance.now();
            let ranking = JSON.parse(localStorage.getItem("ranking")) || [];
            ranking.push({nome,tempo});
            ranking.sort((a,b)=>a.tempo-b.tempo);
            localStorage.setItem("ranking",JSON.stringify(ranking));
            window.location.href="ranking.html";
        }
        prevU = uPos;

        placeCar();

        // Câmera
        const s = sample(uPos,vPos);
        const camOffset = s.tangent.clone().multiplyScalar(-15).add(new THREE.Vector3(0,6,0));
        const camPos = s.pos.clone().add(camOffset);
        camera.position.lerp(camPos,0.12);
        camera.lookAt(s.pos);

        renderer.render(scene,camera);
        requestAnimationFrame(loop);
    }

    window.addEventListener('resize',()=>{
        camera.aspect=window.innerWidth/window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth,window.innerHeight);
    });

    loop();
}
