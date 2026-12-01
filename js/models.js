import * as THREE from 'three';

/**
 * Shared procedural material helpers for museum-grade sculptural lighting
 */
function matStone(color = 0xc9beab, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.08,
    flatShading: true,
  });
}

function matGold(color = 0xdfb259, emissiveIntensity = 0.14) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.85,
    emissive: new THREE.Color(color).multiplyScalar(0.4),
    emissiveIntensity,
  });
}

function matBronze(color = 0x8f6b43) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.42,
    metalness: 0.74,
  });
}

function matGlow(color = 0xffd27d, intensity = 0.9, opacity = 0.92) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.2,
    metalness: 0.1,
    transparent: opacity < 1,
    opacity,
  });
}

function matWood(color = 0x7a4f2b) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.06,
  });
}

/**
 * Museum pedestal base shared by every 3D timeline exhibit
 */
export function createPedestal(accentHex) {
  const group = new THREE.Group();
  const accent = new THREE.Color(accentHex);

  // Dark basalt lower plinth
  const baseGeo = new THREE.CylinderGeometry(1.55, 1.85, 0.34, 8);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.65,
    metalness: 0.25,
    flatShading: true,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -1.38;
  group.add(base);

  // Upper bronze stepped collar
  const collarGeo = new THREE.CylinderGeometry(1.26, 1.44, 0.16, 8);
  const collar = new THREE.Mesh(collarGeo, matBronze(0x63503b));
  collar.position.y = -1.14;
  group.add(collar);

  // Subtle recessed era ring
  const ringGeo = new THREE.TorusGeometry(1.38, 0.032, 12, 48);
  const ringMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.6,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.07;
  group.add(ring);

  return { group, ring, ringMat };
}

/**
 * Builds one of 20 unique procedural 3D exhibits and returns
 * { meshGroup, animate(t, dt, isActive) }
 */
export function createExhibitModel(type, accentHex) {
  const root = new THREE.Group();
  const accent = new THREE.Color(accentHex);
  const animators = [];

  switch (type) {
    /* 1. CREATION — Living Earth globe, atmospheric halo, orbiting moon, 6 golden day-rings */
    case 'creation': {
      const earth = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.95, 3),
        new THREE.MeshStandardMaterial({
          color: 0x2c6e8f,
          roughness: 0.55,
          metalness: 0.15,
          flatShading: true,
        })
      );
      earth.position.y = 0.2;
      root.add(earth);

      // Stylized landmass patches
      const landMat = new THREE.MeshStandardMaterial({
        color: 0x5c8f56,
        roughness: 0.75,
        flatShading: true,
      });
      const patches = [
        [0.55, 0.5, 0.6, 0.44],
        [-0.6, 0.35, 0.55, 0.38],
        [0.1, -0.55, 0.72, 0.35],
        [-0.4, -0.25, -0.75, 0.42],
        [0.65, -0.2, -0.55, 0.36],
      ];
      patches.forEach(([x, y, z, r]) => {
        const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), landMat);
        p.position.set(x, y, z).normalize().multiplyScalar(0.76);
        earth.add(p);
      });

      // Atmospheric luminous shell
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 24, 24),
        new THREE.MeshStandardMaterial({
          color: 0x7dc8f0,
          emissive: 0x3b88b8,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.18,
          roughness: 0.1,
        })
      );
      atmo.position.y = 0.2;
      root.add(atmo);

      // Orbiting 6 creative-day golden rings + moon
      const ringGroup = new THREE.Group();
      ringGroup.position.y = 0.2;
      for (let i = 0; i < 3; i++) {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(1.38 + i * 0.16, 0.018, 10, 64),
          matGold(0xe6ba62, 0.3)
        );
        torus.rotation.set(0.5 + i * 0.65, i * 0.8, 0.25 * i);
        ringGroup.add(torus);
      }
      root.add(ringGroup);

      const moonPivot = new THREE.Group();
      moonPivot.position.y = 0.2;
      const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 2), matStone(0xd9d2c5, 0.85));
      moon.position.set(1.62, 0.25, 0);
      moonPivot.add(moon);
      root.add(moonPivot);

      animators.push((t) => {
        earth.rotation.y = t * 0.28;
        ringGroup.rotation.y = -t * 0.16;
        ringGroup.rotation.z = Math.sin(t * 0.4) * 0.12;
        moonPivot.rotation.y = t * 0.65;
      });
      break;
    }

    /* 2. EDEN — Tree of Life & Glowing Seed Promise (Gen. 3:15) */
    case 'eden': {
      // Verdant mound
      const mound = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.25, 0.28, 12),
        new THREE.MeshStandardMaterial({ color: 0x3c6b43, roughness: 0.85, flatShading: true })
      );
      mound.position.y = -0.88;
      root.add(mound);

      // Sculpted twisting trunk
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.35, 8), matWood(0x6b4728));
      trunk.position.y = -0.14;
      root.add(trunk);

      // Branches
      const branchDirs = [
        [0.42, 0.48, 0.15, -0.55, 0.1],
        [-0.4, 0.52, -0.15, 0.52, -0.15],
        [0.12, 0.56, 0.4, 0.12, 0.52],
        [-0.14, 0.5, -0.38, -0.1, -0.5],
      ];
      branchDirs.forEach(([x, y, z, rz, rx]) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.65, 6), matWood(0x6b4728));
        b.position.set(x * 0.6, y - 0.18, z * 0.6);
        b.rotation.set(rx, 0, rz);
        root.add(b);
      });

      // Rich layered canopy
      const canopyMat = new THREE.MeshStandardMaterial({
        color: 0x4b874e,
        roughness: 0.7,
        flatShading: true,
      });
      const canopyParts = [
        [0, 0.92, 0, 0.68],
        [0.52, 0.68, 0.22, 0.48],
        [-0.5, 0.72, -0.2, 0.46],
        [0.15, 0.76, -0.48, 0.44],
        [-0.18, 0.74, 0.46, 0.45],
      ];
      canopyParts.forEach(([x, y, z, r]) => {
        const c = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), canopyMat);
        c.position.set(x, y, z);
        root.add(c);
      });

      // Glowing prophetic "Offspring / Seed" orb + halo hovering beneath canopy
      const seedOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), matGlow(0xffd273, 1.15));
      seedOrb.position.set(0, 0.28, 0.72);
      root.add(seedOrb);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 10, 36), matGold(0xf5c96b, 0.5));
      halo.position.copy(seedOrb.position);
      root.add(halo);

      animators.push((t) => {
        seedOrb.position.y = 0.28 + Math.sin(t * 2.1) * 0.08;
        seedOrb.rotation.y = t * 1.2;
        halo.position.y = seedOrb.position.y;
        halo.rotation.x = t * 0.8;
        halo.rotation.y = t * 0.5;
      });
      break;
    }

    /* 3. DELUGE — Sculpted 3-Deck Noah's Ark on Wave Disc with Rainbow Covenant Arc */
    case 'ark': {
      // Translucent wave base
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(1.22, 1.28, 0.28, 24),
        new THREE.MeshStandardMaterial({
          color: 0x246d87,
          emissive: 0x0e3b4d,
          emissiveIntensity: 0.35,
          roughness: 0.22,
          metalness: 0.3,
          transparent: true,
          opacity: 0.88,
        })
      );
      water.position.y = -0.82;
      root.add(water);

      // Ark group (pitches gently on waves)
      const ark = new THREE.Group();
      ark.position.y = -0.25;
      // Hull (rectangular proportions inspired by Genesis 6:15)
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.58, 0.68), matWood(0x7d4c27));
      ark.add(hull);
      // Deck rib trims
      for (let i = -3; i <= 3; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.72), matWood(0x543118));
        rib.position.x = i * 0.28;
        ark.add(rib);
      }
      // Upper skylight roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.44), matWood(0x966033));
      roof.position.y = 0.36;
      ark.add(roof);
      const glowSlit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.48), matGlow(0xffe099, 0.85));
      glowSlit.position.y = 0.3;
      ark.add(glowSlit);
      root.add(ark);

      // Rainbow Covenant Arc (warm tasteful spectrum)
      const rainbowColors = [0xd96852, 0xe5a34e, 0xe8d068, 0x6ba873, 0x5ca4a9];
      const rainbowGroup = new THREE.Group();
      rainbowGroup.position.set(0, -0.35, -0.22);
      rainbowColors.forEach((hex, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(1.18 + idx * 0.065, 0.024, 10, 48, Math.PI),
          new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.45,
            roughness: 0.3,
            transparent: true,
            opacity: 0.85,
          })
        );
        rainbowGroup.add(arc);
      });
      root.add(rainbowGroup);

      animators.push((t) => {
        ark.rotation.z = Math.sin(t * 1.4) * 0.06;
        ark.rotation.x = Math.cos(t * 1.1) * 0.035;
        ark.position.y = -0.24 + Math.sin(t * 1.6) * 0.05;
      });
      break;
    }

    /* 4. TOWER OF BABEL — Stepped Ziggurat with Scattering Language Shards */
    case 'babel': {
      const tiers = [
        { w: 1.7, h: 0.36, y: -0.78 },
        { w: 1.38, h: 0.36, y: -0.42 },
        { w: 1.06, h: 0.36, y: -0.06 },
        { w: 0.76, h: 0.36, y: 0.3 },
        { w: 0.48, h: 0.32, y: 0.64 },
      ];
      tiers.forEach((tr, idx) => {
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(tr.w, tr.h, tr.w),
          matStone(idx % 2 === 0 ? 0xb5916b : 0x9c7855, 0.82)
        );
        block.position.y = tr.y;
        root.add(block);
      });
      // Central ceremonial ramp
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.2), matStone(0xc9a984));
      ramp.position.set(0, -0.18, 0.62);
      ramp.rotation.x = -0.44;
      root.add(ramp);

      // Orbiting scattered language tablets/shards
      const shards = new THREE.Group();
      const shardList = [];
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const shard = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.24, 0.04),
          matGlow(i % 2 === 0 ? 0x6ec2c7 : 0xe8b96b, 0.65)
        );
        const rad = 0.85 + (i % 3) * 0.24;
        shard.position.set(Math.cos(ang) * rad, 0.68 + (i % 3) * 0.2, Math.sin(ang) * rad);
        shard.rotation.set(i * 0.5, ang, i * 0.3);
        shards.add(shard);
        shardList.push({ shard, baseY: shard.position.y, phase: i });
      }
      root.add(shards);

      animators.push((t) => {
        shards.rotation.y = t * 0.35;
        shardList.forEach(({ shard, baseY, phase }) => {
          shard.position.y = baseY + Math.sin(t * 2 + phase) * 0.08;
        });
      });
      break;
    }

    /* 5. ABRAHAMIC COVENANT — Patriarch's Tent, Stone Altar & Starry Promise Canopy */
    case 'abraham': {
      // Desert plateau
      const sand = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.24, 0.2, 16),
        matStone(0xc7a87c, 0.9)
      );
      sand.position.y = -0.88;
      root.add(sand);

      // Tent
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.72, 4), matStone(0xd9c6a5, 0.85));
      tent.position.set(-0.38, -0.42, 0.1);
      tent.rotation.y = Math.PI / 4;
      root.add(tent);

      // Stone altar with ember glow
      const altar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.46), matStone(0x8e8375, 0.9));
      altar.position.set(0.45, -0.62, 0.15);
      root.add(altar);

      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), matGlow(0xffa84c, 1.25));
      flame.position.set(0.45, -0.32, 0.15);
      root.add(flame);

      // Starfield canopy ("Look up to the heavens and count the stars")
      const starCanopy = new THREE.Group();
      starCanopy.position.y = 0.52;
      const starGeo = new THREE.OctahedronGeometry(0.065, 0);
      const starMat = matGlow(0xfff0c2, 1.2);
      for (let i = 0; i < 18; i++) {
        const phi = Math.acos(1 - (i + 0.5) / 18) * 0.75;
        const theta = i * 2.39996;
        const r = 1.05;
        const s = new THREE.Mesh(starGeo, starMat);
        s.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) - 0.15, r * Math.sin(phi) * Math.sin(theta));
        s.scale.setScalar(0.65 + (i % 4) * 0.25);
        starCanopy.add(s);
      }
      root.add(starCanopy);

      animators.push((t) => {
        starCanopy.rotation.y = t * 0.22;
        flame.scale.y = 1 + Math.sin(t * 7) * 0.18;
        flame.rotation.y = t * 1.5;
      });
      break;
    }

    /* 6. EXODUS — Parted Red Sea Walls & Twin Tablets of the Mosaic Law */
    case 'exodus': {
      // Twin sculpted Sea Walls
      const waveMat = new THREE.MeshStandardMaterial({
        color: 0x247d91,
        emissive: 0x0f3f4d,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.2,
        transparent: true,
        opacity: 0.82,
      });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 1.45), waveMat);
      leftWall.position.set(-0.88, -0.45, 0);
      leftWall.rotation.z = 0.14;
      root.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 1.45), waveMat);
      rightWall.position.set(0.88, -0.45, 0);
      rightWall.rotation.z = -0.14;
      root.add(rightWall);

      // Dry sea-floor path
      const path = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.52), matStone(0xc29e70, 0.9));
      path.position.y = -0.9;
      root.add(path);

      // Twin Law Tablets hovering above Sinai path
      const tablets = new THREE.Group();
      tablets.position.y = 0.42;
      [-0.36, 0.36].forEach((x, idx) => {
        const tGroup = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.88, 0.12), matStone(0xd8cbb8, 0.72));
        const arch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.29, 0.29, 0.12, 16, 1, false, 0, Math.PI),
          matStone(0xd8cbb8, 0.72)
        );
        arch.rotation.z = Math.PI / 2;
        arch.rotation.y = Math.PI / 2;
        arch.position.y = 0.44;
        tGroup.add(body, arch);

        // Engraved golden law lines
        for (let l = 0; l < 5; l++) {
          const line = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.032, 0.14), matGold(0xe0a94f, 0.55));
          line.position.y = 0.26 - l * 0.14;
          tGroup.add(line);
        }
        tGroup.position.x = x;
        tGroup.rotation.y = idx === 0 ? 0.14 : -0.14;
        tablets.add(tGroup);
      });
      root.add(tablets);

      animators.push((t) => {
        tablets.position.y = 0.42 + Math.sin(t * 1.7) * 0.06;
        leftWall.scale.y = 1 + Math.sin(t * 2.2) * 0.05;
        rightWall.scale.y = 1 + Math.cos(t * 2.2) * 0.05;
      });
      break;
    }

    /* 7. PROMISED LAND — Golden Ark of the Covenant & Carrying Poles */
    case 'arkCovenant': {
      const arkGroup = new THREE.Group();
      arkGroup.position.y = -0.05;

      // Golden chest
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.68, 0.74), matGold(0xe5b855, 0.25));
      arkGroup.add(chest);

      // Ornate crown molding
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.84), matGold(0xf5cf76, 0.35));
      trim.position.y = 0.34;
      arkGroup.add(trim);

      // Carrying poles
      [-0.4, 0.4].forEach((z) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.3, 10), matGold(0xdba544, 0.15));
        pole.rotation.z = Math.PI / 2;
        pole.position.set(0, -0.22, z);
        arkGroup.add(pole);
      });

      // Stylized facing Cherubs with outstretched wings
      [-0.42, 0.42].forEach((x) => {
        const dir = x < 0 ? 1 : -1;
        const fig = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), matGold(0xf7d882, 0.35));
        fig.position.set(x, 0.56, 0);
        arkGroup.add(fig);

        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.26), matGold(0xfae29a, 0.45));
        wing.position.set(x + dir * 0.2, 0.76, 0);
        wing.rotation.z = dir * 0.35;
        arkGroup.add(wing);
      });

      // Shekinah light glow between cherubs
      const lightCore = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), matGlow(0xfff1ba, 1.4, 0.9));
      lightCore.position.y = 0.66;
      arkGroup.add(lightCore);

      root.add(arkGroup);

      animators.push((t) => {
        arkGroup.position.y = -0.05 + Math.sin(t * 1.5) * 0.07;
        lightCore.scale.setScalar(1 + Math.sin(t * 3.5) * 0.12);
      });
      break;
    }

    /* 7B. PERIOD OF THE JUDGES — Gideon's Torch, Bronze Scales of Justice & Shofar Horn */
    case 'judges': {
      // Stone justice pedestal stand & bronze pillar
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.55, 10), matBronze(0x8f6b43));
      stand.position.y = -0.15;
      root.add(stand);

      // Balanced bronze crossbar + twin hanging pans
      const beam = new THREE.Group();
      beam.position.y = 0.56;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.065, 0.07), matGold(0xe0b256, 0.25));
      beam.add(bar);

      [-0.72, 0.72].forEach((x) => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 6), matGold(0xd8a852, 0.2));
        cord.position.set(x, -0.26, 0);
        const pan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.18, 0.09, 14),
          matGold(0xe5b855, 0.3)
        );
        pan.position.set(x, -0.54, 0);
        beam.add(cord, pan);
      });
      root.add(beam);

      // Gideon's Torch & Radiant Flame crowning the center
      const torchCup = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 8), matBronze(0xa67440));
      torchCup.rotation.x = Math.PI;
      torchCup.position.y = 0.72;
      root.add(torchCup);

      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), matGlow(0xffb84d, 1.35));
      flame.scale.set(0.8, 1.5, 0.8);
      flame.position.y = 1.04;
      root.add(flame);

      // Curved Ram's Horn (Shofar) resting across lower base
      const horn = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.075, 10, 24, Math.PI * 0.75),
        matStone(0xd9c29c, 0.65)
      );
      horn.position.set(0, -0.52, 0.42);
      horn.rotation.set(0.35, 0.2, -0.4);
      root.add(horn);

      animators.push((t) => {
        beam.rotation.z = Math.sin(t * 1.4) * 0.08;
        flame.scale.y = 1.45 + Math.sin(t * 6.5) * 0.18;
        flame.rotation.y = t * 1.6;
      });
      break;
    }

    /* 8. DAVIDIC COVENANT — Royal Crown, Scepter & Harp Emblem */
    case 'david': {
      const crownGroup = new THREE.Group();
      crownGroup.position.y = 0.15;

      // Crown band
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.66, 0.38, 12, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xe3b44c,
          roughness: 0.25,
          metalness: 0.88,
          side: THREE.DoubleSide,
        })
      );
      crownGroup.add(band);

      // 8 Crown spires + glowing finials
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 4), matGold(0xf0c560, 0.25));
        spire.position.set(Math.cos(ang) * 0.7, 0.34, Math.sin(ang) * 0.7);
        crownGroup.add(spire);

        const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), matGlow(0xffdf8e, 0.95));
        jewel.position.set(Math.cos(ang) * 0.7, 0.55, Math.sin(ang) * 0.7);
        crownGroup.add(jewel);
      }
      root.add(crownGroup);

      // Diagonal Royal Scepter (Gen 49:10; 2 Sam 7:16)
      const scepter = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 1.95, 12), matGold(0xd89f43, 0.2));
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), matGlow(0xffcf70, 0.95));
      orb.position.y = 1.02;
      scepter.add(shaft, orb);
      scepter.rotation.z = -0.35;
      scepter.position.y = 0.05;
      root.add(scepter);

      animators.push((t) => {
        crownGroup.rotation.y = t * 0.45;
        crownGroup.position.y = 0.15 + Math.sin(t * 1.8) * 0.06;
      });
      break;
    }

    /* 9. SOLOMON'S TEMPLE — Architectural Sanctuary with Twin Bronze Pillars (Jachin & Boaz) */
    case 'temple': {
      // Stepped stone foundation
      const foundation = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 1.35), matStone(0xd9cdb8, 0.75));
      foundation.position.y = -0.82;
      root.add(foundation);

      // Main Temple Sanctuary
      const hall = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.88, 0.86), matStone(0xede3cf, 0.65));
      hall.position.set(-0.1, -0.26, 0);
      root.add(hall);

      // Golden roof fascia & Most Holy glow
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.92), matGold(0xe6b957, 0.3));
      fascia.position.set(-0.1, 0.22, 0);
      root.add(fascia);

      // Porch / Ulam front entrance
      const porch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.05, 0.88), matStone(0xe6d9c2, 0.68));
      porch.position.set(0.62, -0.18, 0);
      root.add(porch);

      // Twin Copper Pillars (Jachin & Boaz)
      [-0.26, 0.26].forEach((z) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.92, 12), matBronze(0xb87b44));
        pillar.position.set(0.88, -0.24, z);
        root.add(pillar);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), matGold(0xd8964e, 0.25));
        cap.position.set(0.88, 0.24, z);
        root.add(cap);
      });

      // Cloud of Glory hovering above sanctuary
      const glory = new THREE.Group();
      glory.position.set(-0.15, 0.78, 0);
      const puffMat = matGlow(0xfff1c9, 0.85, 0.68);
      [
        [0, 0, 0, 0.34],
        [0.26, -0.05, 0.1, 0.24],
        [-0.24, -0.04, -0.08, 0.25],
      ].forEach(([x, y, z, r]) => {
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), puffMat);
        p.position.set(x, y, z);
        glory.add(p);
      });
      root.add(glory);

      animators.push((t) => {
        glory.position.y = 0.78 + Math.sin(t * 1.6) * 0.06;
        glory.rotation.y = t * 0.25;
      });
      break;
    }

    /* 10. DIVIDED KINGDOM — Cleaved Kingdom Monolith & Prophetic Scroll */
    case 'divided': {
      // Northern 10-Tribe Half (Israel)
      const north = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.25, 0.62), matStone(0x9d7a64, 0.8));
      north.position.set(-0.56, -0.08, 0);
      north.rotation.z = 0.12;
      root.add(north);

      // Southern 2-Tribe Half (Judah — crowned with gold trim)
      const south = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.62), matStone(0xcab697, 0.72));
      south.position.set(0.56, -0.12, 0);
      south.rotation.z = -0.1;
      root.add(south);

      const judahTrim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.66), matGold(0xe0b256, 0.35));
      judahTrim.position.set(0.5, 0.45, 0);
      judahTrim.rotation.z = -0.1;
      root.add(judahTrim);

      // Glowing rift seam / prophetic warning scroll rising between them
      const scroll = new THREE.Group();
      scroll.position.set(0, 0.48, 0);
      const parchment = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.78, 14), matGlow(0xf5deb3, 0.5));
      parchment.rotation.z = Math.PI / 2;
      const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), matWood(0x6e4320));
      rodL.rotation.z = Math.PI / 2;
      scroll.add(parchment, rodL);
      root.add(scroll);

      animators.push((t) => {
        scroll.position.y = 0.5 + Math.sin(t * 1.9) * 0.08;
        scroll.rotation.y = t * 0.6;
      });
      break;
    }

    /* 11. JERUSALEM DESTROYED (607 B.C.E.) — Breached Wall, Fallen Column & 70-Year Hourglass */
    case 'exile': {
      // Fractured city wall segments
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.28), matStone(0x8c7b6a, 0.9));
      wallL.position.set(-0.62, -0.52, -0.2);
      wallL.rotation.z = 0.08;
      root.add(wallL);

      const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.28), matStone(0x7c6e5f, 0.9));
      wallR.position.set(0.66, -0.6, -0.15);
      wallR.rotation.z = -0.12;
      root.add(wallR);

      // Fallen broken column
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 1.05, 10), matStone(0xb2a28e, 0.85));
      col.rotation.z = Math.PI / 2 - 0.14;
      col.position.set(-0.1, -0.78, 0.36);
      root.add(col);

      // 70-Year Prophetic Hourglass hovering in the breach
      const hourglass = new THREE.Group();
      hourglass.position.y = 0.35;
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xe6d4b5,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.55,
      });
      const coneTop = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 16), glassMat);
      coneTop.rotation.x = Math.PI;
      coneTop.position.y = 0.26;
      const coneBot = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 16), glassMat);
      coneBot.position.y = -0.26;
      const sandCore = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 12), matGlow(0xd98f46, 0.75));
      sandCore.position.y = -0.33;
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 16), matBronze(0x8f6b43));
      capTop.position.y = 0.54;
      const capBot = capTop.clone();
      capBot.position.y = -0.54;
      hourglass.add(coneTop, coneBot, sandCore, capTop, capBot);
      root.add(hourglass);

      // Rising ember sparks
      const embers = [];
      for (let i = 0; i < 8; i++) {
        const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), matGlow(0xe36c45, 1.3));
        e.position.set((Math.random() - 0.5) * 1.4, -0.5 + Math.random() * 1.2, (Math.random() - 0.5) * 0.9);
        root.add(e);
        embers.push({ mesh: e, speed: 0.45 + Math.random() * 0.4, offset: i * 0.8 });
      }

      animators.push((t) => {
        hourglass.rotation.y = t * 0.4;
        hourglass.position.y = 0.35 + Math.sin(t * 1.5) * 0.06;
        embers.forEach(({ mesh, speed, offset }) => {
          mesh.position.y = -0.7 + ((t * speed + offset) % 1.9);
        });
      });
      break;
    }

    /* 12. FALL OF BABYLON & RETURN (539–537 B.C.E.) — Cyrus Cylinder & Open Gate */
    case 'cyrus': {
      // Lowered Babylonian Twin Gate Pillars
      [-0.78, 0.78].forEach((x) => {
        const gate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 0.36), matStone(0x4b708f, 0.65));
        gate.position.set(x, -0.38, -0.2);
        root.add(gate);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.42), matGold(0xd8a852, 0.2));
        cap.position.set(x, 0.18, -0.2);
        root.add(cap);
      });

      // Rotating Clay Cyrus Cylinder (barrel-shaped decree)
      const cylGroup = new THREE.Group();
      cylGroup.position.set(0, 0.42, 0.18);
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 1.12, 20),
        matStone(0xc99c6b, 0.72)
      );
      barrel.rotation.z = Math.PI / 2;
      cylGroup.add(barrel);

      // Cuneiform golden bands around cylinder
      [-0.3, 0, 0.3].forEach((x) => {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.015, 8, 28), matGold(0xecc26b, 0.45));
        band.rotation.y = Math.PI / 2;
        band.position.x = x;
        cylGroup.add(band);
      });
      root.add(cylGroup);

      // Glowing return road ribbon passing between open gates
      const road = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 1.55), matGlow(0x9ec979, 0.65, 0.85));
      road.position.set(0, -0.88, 0.05);
      root.add(road);

      animators.push((t) => {
        cylGroup.rotation.x = t * 0.7;
        cylGroup.position.y = 0.42 + Math.sin(t * 1.6) * 0.06;
      });
      break;
    }

    /* 13. 70 WEEKS (455 B.C.E.) — Rebuilt Jerusalem Wall & Messianic Prophetic Astrolabe */
    case 'seventyWeeks': {
      // Rebuilt crenellated stone watchtower base
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.78, 8), matStone(0xd4c3a3, 0.75));
      tower.position.y = -0.52;
      root.add(tower);

      // Prophetic Astrolabe / 70-Week Celestial Dial
      const astro = new THREE.Group();
      astro.position.y = 0.46;

      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 12, 48), matGold(0xdfb259, 0.35));
      const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 12, 42), matBronze(0xa3c27d));
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 10, 32), matGold(0xf5d282, 0.5));
      const coreStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), matGlow(0xfff0b3, 1.25));

      astro.add(outerRing, midRing, innerRing, coreStar);
      root.add(astro);

      animators.push((t) => {
        outerRing.rotation.y = t * 0.4;
        midRing.rotation.x = t * 0.6;
        midRing.rotation.y = -t * 0.3;
        innerRing.rotation.z = t * 0.85;
        coreStar.rotation.y = -t * 1.1;
      });
      break;
    }

    /* 14. BIRTH & ANOINTING OF JESUS (2 B.C.E.–29 C.E.) — Radiant Star & Descending Spirit Dove */
    case 'messiah': {
      // Jordan Ripple Discs
      for (let i = 0; i < 3; i++) {
        const rip = new THREE.Mesh(
          new THREE.TorusGeometry(0.42 + i * 0.28, 0.022, 8, 40),
          matGlow(0x7ac3d4, 0.55, 0.75 - i * 0.18)
        );
        rip.rotation.x = Math.PI / 2;
        rip.position.y = -0.84;
        root.add(rip);
      }

      // Radiant 8-point Messianic Star Sculpture
      const starGroup = new THREE.Group();
      starGroup.position.y = 0.34;
      const octa1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), matGlow(0xffe194, 0.95));
      const octa2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), matGold(0xf2c566, 0.55));
      octa2.rotation.set(Math.PI / 4, Math.PI / 4, 0);
      starGroup.add(octa1, octa2);

      // Descending stylized dove wings
      const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.82, 4), matGlow(0xffffff, 0.95, 0.92));
      wingL.rotation.z = 1.25;
      wingL.position.set(-0.48, 0.18, 0.18);
      const wingR = wingL.clone();
      wingR.rotation.z = -1.25;
      wingR.position.x = 0.48;
      starGroup.add(wingL, wingR);

      root.add(starGroup);

      animators.push((t) => {
        starGroup.rotation.y = t * 0.45;
        starGroup.position.y = 0.34 + Math.sin(t * 1.7) * 0.08;
        wingL.rotation.z = 1.25 + Math.sin(t * 3.2) * 0.14;
        wingR.rotation.z = -1.25 - Math.sin(t * 3.2) * 0.14;
      });
      break;
    }

    /* 15. RANSOM & RESURRECTION (33 C.E.) — Empty Rock Tomb, Rolled Stone & Dawn Shafts */
    case 'ransom': {
      // Sculpted limestone tomb facade with dark arched recess
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), matStone(0xcbbda6, 0.85));
      rock.scale.set(1.15, 0.9, 0.72);
      rock.position.set(-0.1, -0.2, -0.2);
      root.add(rock);

      // Glowing open doorway
      const doorway = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16, 1, false, 0, Math.PI),
        matGlow(0xffe6a6, 1.35)
      );
      doorway.rotation.x = Math.PI / 2;
      doorway.position.set(-0.1, -0.42, 0.36);
      root.add(doorway);

      // Rolled-away circular millstone beside entrance
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 20), matStone(0xa89b87, 0.85));
      stone.rotation.x = Math.PI / 2;
      stone.rotation.z = 0.2;
      stone.position.set(0.76, -0.5, 0.45);
      root.add(stone);

      // Rising dawn light beams
      const beams = new THREE.Group();
      beams.position.set(-0.1, -0.2, 0.35);
      for (let i = -2; i <= 2; i++) {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.08, 1.55, 8),
          matGlow(0xfff0be, 1.1, 0.42)
        );
        beam.position.set(i * 0.18, 0.72, 0.1);
        beam.rotation.z = -i * 0.22;
        beams.add(beam);
      }
      root.add(beams);

      animators.push((t) => {
        beams.children.forEach((b, idx) => {
          b.material.opacity = 0.3 + 0.22 * Math.sin(t * 2.2 + idx * 0.7);
        });
      });
      break;
    }

    /* 16. PENTECOST & EARLY CHRISTIANITY (33–36 C.E.) — Expanding Globe & Tongues of Flame */
    case 'pentecost': {
      const globe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.72, 2),
        new THREE.MeshStandardMaterial({
          color: 0x3b586e,
          roughness: 0.55,
          metalness: 0.25,
          wireframe: true,
        })
      );
      globe.position.y = -0.15;
      root.add(globe);

      const core = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 20), matStone(0x283a4a, 0.6));
      core.position.y = -0.15;
      root.add(core);

      // Missionary arc lines radiating from Jerusalem
      for (let i = 0; i < 4; i++) {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(0.84, 0.018, 8, 40, Math.PI * 0.75),
          matGold(0xecc26b, 0.55)
        );
        arc.position.y = -0.15;
        arc.rotation.set(0.5 * i, (i * Math.PI) / 2, 0.35);
        root.add(arc);
      }

      // Crown of radiant Pentecost flames above
      const flames = new THREE.Group();
      flames.position.y = 0.82;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), matGlow(0xffb44c, 1.2));
        fl.position.set(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38);
        flames.add(fl);
      }
      const centerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 8), matGlow(0xffe184, 1.35));
      centerFlame.position.y = 0.08;
      flames.add(centerFlame);
      root.add(flames);

      animators.push((t) => {
        globe.rotation.y = t * 0.32;
        flames.rotation.y = -t * 0.45;
        flames.children.forEach((f, idx) => {
          f.scale.y = 1 + Math.sin(t * 5 + idx) * 0.16;
        });
      });
      break;
    }

    /* 17. JERUSALEM 70 C.E. & REVELATION (96 C.E.) — Seven-Sealed Scroll above Patmos Isle */
    case 'revelation': {
      // Rocky Patmos island base
      const isle = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.48, 7), matStone(0x6e6a63, 0.9));
      isle.position.y = -0.72;
      root.add(isle);

      // Unfurling Golden Scroll
      const scrollGroup = new THREE.Group();
      scrollGroup.position.y = 0.32;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 1.28, 20, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
        new THREE.MeshStandardMaterial({
          color: 0xf0e1c2,
          roughness: 0.65,
          side: THREE.DoubleSide,
        })
      );
      body.rotation.z = Math.PI / 2;
      scrollGroup.add(body);

      // Two ornate scroll rollers
      [-0.68, 0.68].forEach((x) => {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 12), matGold(0xdfb259, 0.25));
        roller.position.set(x, 0, 0.25);
        scrollGroup.add(roller);
      });

      // Seven Glowing Crimson/Gold Seals hovering in an arc
      const seals = new THREE.Group();
      for (let i = 0; i < 7; i++) {
        const a = -0.9 + (i / 6) * 1.8;
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 12), matGlow(0xd9624c, 0.9));
        seal.rotation.x = Math.PI / 2;
        seal.position.set(Math.sin(a) * 0.82, 0.65 + Math.cos(a) * 0.16, 0.22);
        seals.add(seal);
      }
      scrollGroup.add(seals);
      root.add(scrollGroup);

      animators.push((t) => {
        scrollGroup.position.y = 0.32 + Math.sin(t * 1.5) * 0.07;
        scrollGroup.rotation.y = Math.sin(t * 0.6) * 0.25;
      });
      break;
    }

    /* 18. 1914 C.E. — Heavenly Enthronement, Crowned Kingdom & 2,520-Year Seven-Times Dial */
    case 'kingdom1914': {
      // 2,520-Year Orbital Ring ("Seven Times")
      const dial = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 14, 60), matGold(0xe6b856, 0.45));
      dial.rotation.x = Math.PI / 2 - 0.32;
      dial.position.y = 0.05;
      root.add(dial);

      // 7 Time-markers along the dial
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), matGlow(0xffe194, 1.1));
        marker.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0);
        dial.add(marker);
      }

      // Stylized Heavenly Throne + Crown centerpiece
      const throne = new THREE.Group();
      throne.position.y = 0.08;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.62), matGold(0xd8a346, 0.3));
      seat.position.y = -0.24;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.05, 0.14), matGold(0xe8ba5c, 0.35));
      back.position.set(0, 0.24, -0.26);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 10, 24), matGlow(0xffe49e, 1.0));
      crown.rotation.x = Math.PI / 2;
      crown.position.set(0, 0.96, -0.1);
      throne.add(seat, back, crown);
      root.add(throne);

      animators.push((t) => {
        dial.rotation.z = t * 0.35;
        crown.position.y = 0.96 + Math.sin(t * 2.1) * 0.06;
        crown.rotation.z = t * 0.6;
      });
      break;
    }

    /* 19. GREAT TRIBULATION — Shattering Spire, Darkened Eclipse & Converging Coalition */
    case 'tribulation': {
      // Fracturing spire (Fall of Babylon the Great)
      const spireLower = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.52, 0.82, 6), matStone(0x635754, 0.85));
      spireLower.position.y = -0.48;
      root.add(spireLower);

      const spireUpper = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 6), matStone(0x786560, 0.85));
      spireUpper.position.set(0.18, 0.22, 0.08);
      spireUpper.rotation.z = -0.34;
      root.add(spireUpper);

      // Darkened Sun / Blood-Moon Celestial Eclipse above
      const eclipseGroup = new THREE.Group();
      eclipseGroup.position.set(0, 0.95, -0.15);
      const darkSun = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0x100c0d, roughness: 0.9 })
      );
      const corona = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 12, 42), matGlow(0xd95843, 1.35));
      eclipseGroup.add(darkSun, corona);
      root.add(eclipseGroup);

      // Converging Coalition Arrows/Shields (Gog of Magog)
      const ring = new THREE.Group();
      ring.position.y = -0.2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const wedge = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 4), matGlow(0xcf4f3c, 0.75));
        wedge.position.set(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05);
        wedge.lookAt(0, 0, 0);
        wedge.rotateX(Math.PI / 2);
        ring.add(wedge);
      }
      root.add(ring);

      animators.push((t) => {
        ring.rotation.y = t * 0.45;
        corona.scale.setScalar(1 + Math.sin(t * 3.2) * 0.06);
        spireUpper.position.y = 0.22 + Math.sin(t * 2.4) * 0.04;
      });
      break;
    }

    /* 20. ARMAGEDDON & KINGDOM VICTORY — Warrior-King's Radiant Sword, Crown & New World Dawn */
    case 'armageddon': {
      // Descending Golden Sword of Judgment (Rev. 19:15)
      const sword = new THREE.Group();
      sword.position.y = 0.25;
      const blade = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), matGlow(0xfff1c4, 1.35));
      blade.scale.set(0.65, 5.2, 0.28);
      blade.position.y = -0.15;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.14), matGold(0xf0c15a, 0.55));
      guard.position.y = 0.65;
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.42, 10), matGold(0xd69f41, 0.3));
      hilt.position.y = 0.9;
      const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matGlow(0xffe184, 1.2));
      pommel.position.y = 1.15;
      sword.add(blade, guard, hilt, pommel);
      root.add(sword);

      // Expanding Victory Shockwave / Paradise Dawn Halo
      const shockRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.032, 12, 48), matGlow(0xf5c869, 1.0, 0.88));
      shockRing1.rotation.x = Math.PI / 2;
      shockRing1.position.y = -0.68;
      root.add(shockRing1);

      const shockRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 12, 48), matGlow(0xd96148, 0.9, 0.7));
      shockRing2.rotation.x = Math.PI / 2;
      shockRing2.position.y = -0.78;
      root.add(shockRing2);

      // Ascending Golden Light Column (New World Horizon)
      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.72, 2.2, 20, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xffe4a0,
          emissive: 0xe6ab4c,
          emissiveIntensity: 0.7,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
        })
      );
      column.position.y = 0.2;
      root.add(column);

      animators.push((t) => {
        sword.position.y = 0.25 + Math.sin(t * 2.0) * 0.08;
        sword.rotation.y = t * 0.5;
        shockRing1.scale.setScalar(1 + Math.sin(t * 2.6) * 0.07);
        shockRing2.scale.setScalar(1 + Math.cos(t * 2.6) * 0.08);
        column.rotation.y = -t * 0.25;
      });
      break;
    }

    default: {
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), matGold(accent.getHex(), 0.4));
      root.add(orb);
      animators.push((t) => {
        orb.rotation.y = t * 0.5;
      });
    }
  }

  return {
    meshGroup: root,
    animate(t, dt, isActive) {
      for (const fn of animators) {
        fn(t, dt, isActive);
      }
    },
  };
}
