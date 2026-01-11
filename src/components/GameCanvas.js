import React, { useRef, useEffect } from 'react';

const GameCanvas = ({ active, onGameOver }) => {
    const canvasRef = useRef(null);
    const requestRef = useRef();
    const enemiesRef = useRef([]);
    const playerRef = useRef({ x: 0, y: 0, r: 8 });
    const frameCountRef = useRef(0);
    const scoreRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        const handleMouseMove = (e) => {
            playerRef.current.x = e.clientX;
            playerRef.current.y = e.clientY;
        };
        window.addEventListener('mousemove', handleMouseMove);

        if (!active && enemiesRef.current.length === 0) {
            for (let i = 0; i < 30; i++) spawnEnemy(canvas.width, canvas.height, true);
        }

        const gameLoop = () => {
            // Clear background (White)
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (active) {
                frameCountRef.current++;
                scoreRef.current = Math.floor(frameCountRef.current / 10);

                // Score (Black)
                ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
                ctx.font = '200px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(scoreRef.current, canvas.width / 2, canvas.height / 2);

                const spawnRate = Math.max(5, 60 - Math.floor(scoreRef.current / 50));
                if (frameCountRef.current % spawnRate === 0) {
                    spawnEnemy(canvas.width, canvas.height, false);
                }
            }

            // Player (Black Circle)
            if (active) {
                const { x, y, r } = playerRef.current;
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fillStyle = '#000000';
                ctx.fill();
            }

            // Enemies
            enemiesRef.current.forEach((enemy) => {
                enemy.x += enemy.vx;
                enemy.y += enemy.vy;

                // Bounce only if moving OUT of bounds
                if ((enemy.x < 0 && enemy.vx < 0) || (enemy.x > canvas.width && enemy.vx > 0)) {
                    enemy.vx *= -1;
                }
                if ((enemy.y < 0 && enemy.vy < 0) || (enemy.y > canvas.height && enemy.vy > 0)) {
                    enemy.vy *= -1;
                }

                ctx.fillStyle = '#000000';
                ctx.beginPath();

                if (enemy.type === 'square') {
                    ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r, enemy.r * 2, enemy.r * 2);
                } else {
                    ctx.arc(enemy.x, enemy.y, enemy.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                if (active) {
                    const dx = enemy.x - playerRef.current.x;
                    const dy = enemy.y - playerRef.current.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    // Simple circular collision approximation for both shapes to keep it efficient
                    // For a "perfect" square collision we'd need AABB vs Circle logic but this is fine for "simple minimal"
                    if (dist < enemy.r + playerRef.current.r) {
                        onGameOver(scoreRef.current);
                    }
                }
            });

            requestRef.current = requestAnimationFrame(gameLoop);
        };

        function spawnEnemy(w, h, randomPos) {
            const r = 10 + Math.random() * 20;
            let x, y;
            if (randomPos) {
                x = Math.random() * w;
                y = Math.random() * h;
            } else {
                if (Math.random() < 0.5) {
                    x = Math.random() < 0.5 ? -r : w + r;
                    y = Math.random() * h;
                } else {
                    x = Math.random() * w;
                    y = Math.random() < 0.5 ? -r : h + r;
                }
            }

            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 4 + (scoreRef.current / 500);

            enemiesRef.current.push({
                x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r,
                type: Math.random() < 0.5 ? 'circle' : 'square'
            });
        }

        if (active) {
            enemiesRef.current = [];
            frameCountRef.current = 0;
            scoreRef.current = 0;
        }

        requestRef.current = requestAnimationFrame(gameLoop);

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(requestRef.current);
        };
    }, [active, onGameOver]);

    return <canvas ref={canvasRef} style={{ display: 'block', position: 'absolute', top: 0, left: 0, zIndex: 1 }} />;
};

export default GameCanvas;
