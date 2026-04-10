class Game {
    constructor(size = 4) {
        this.size = size;
        this.startTiles = 2;
        this.score = 0;
        this.bestScore = parseInt(localStorage.getItem('bestScore')) || 0;
        this.over = false;
        this.won = false;
        this.keepPlaying = false;

        this.setup();
    }

    setup() {
        this.grid = Array(this.size).fill().map(() => Array(this.size).fill(null));
        this.score = 0;
        this.over = false;
        this.won = false;
        this.keepPlaying = false;

        this.addStartTiles();
        this.updateBestScore();
        this.actuate();
    }

    addStartTiles() {
        for (let i = 0; i < this.startTiles; i++) {
            this.addRandomTile();
        }
    }

    addRandomTile() {
        const availableCells = this.getAvailableCells();
        if (availableCells.length > 0) {
            const randomCell = availableCells[Math.floor(Math.random() * availableCells.length)];
            const value = Math.random() < 0.9 ? 2 : 4;
            this.grid[randomCell.y][randomCell.x] = {
                value,
                x: randomCell.x,
                y: randomCell.y,
                new: true
            };
        }
    }

    getAvailableCells() {
        const cells = [];
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (!this.grid[y][x]) {
                    cells.push({ x, y });
                }
            }
        }
        return cells;
    }

    move(direction) {
        // 0: up, 1: right, 2: down, 3: left
        if (this.over) return;

        let moved = false;
        const vector = this.getVector(direction);
        const traversals = this.buildTraversals(vector);

        // Clear 'new' and 'merged' flags before move
        this.prepareTiles();

        traversals.x.forEach(x => {
            traversals.y.forEach(y => {
                const tile = this.grid[y][x];

                if (tile) {
                    const positions = this.findFarthestPosition({ x, y }, vector);
                    const next = this.grid[positions.next.y]?.[positions.next.x];

                    // Only merge with the next tile if it has the same value and has not already merged,
                    // and also make sure the next tile is actually there.
                    if (next && next.value === tile.value && !next.merged) {
                        const merged = {
                            value: tile.value * 2,
                            x: positions.next.x,
                            y: positions.next.y,
                            merged: true
                        };

                        this.grid[merged.y][merged.x] = merged;
                        this.grid[y][x] = null;

                        // Update score
                        this.score += merged.value;
                        if (merged.value === 2048) this.won = true;

                        moved = true;
                    } else {
                        if (positions.farthest.x !== x || positions.farthest.y !== y) {
                            this.grid[positions.farthest.y][positions.farthest.x] = {
                                ...tile,
                                x: positions.farthest.x,
                                y: positions.farthest.y
                            };
                            this.grid[y][x] = null;
                            moved = true;
                        }
                    }
                }
            });
        });

        if (moved) {
            this.addRandomTile();
            if (!this.movesAvailable()) {
                this.over = true;
            }
            this.actuate();
        }
    }

    prepareTiles() {
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x]) {
                    delete this.grid[y][x].merged;
                    delete this.grid[y][x].new;
                }
            }
        }
    }

    getVector(direction) {
        const map = {
            0: { x: 0, y: -1 }, // Up
            1: { x: 1, y: 0 },  // Right
            2: { x: 0, y: 1 },  // Down
            3: { x: -1, y: 0 }  // Left
        };
        return map[direction];
    }

    buildTraversals(vector) {
        const traversals = { x: [], y: [] };
        for (let pos = 0; pos < this.size; pos++) {
            traversals.x.push(pos);
            traversals.y.push(pos);
        }

        if (vector.x === 1) traversals.x.reverse();
        if (vector.y === 1) traversals.y.reverse();

        return traversals;
    }

    findFarthestPosition(cell, vector) {
        let previous;
        do {
            previous = cell;
            cell = { x: previous.x + vector.x, y: previous.y + vector.y };
        } while (this.withinBounds(cell) && !this.grid[cell.y][cell.x]);

        return {
            farthest: previous,
            next: cell
        };
    }

    withinBounds(cell) {
        return cell.x >= 0 && cell.x < this.size && cell.y >= 0 && cell.y < this.size;
    }

    movesAvailable() {
        return this.getAvailableCells().length > 0 || this.tileMatchesAvailable();
    }

    tileMatchesAvailable() {
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const tile = this.grid[y][x];
                if (tile) {
                    for (let direction = 0; direction < 4; direction++) {
                        const vector = this.getVector(direction);
                        const cell = { x: x + vector.x, y: y + vector.y };
                        const other = this.grid[cell.y]?.[cell.x];
                        if (other && other.value === tile.value) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    updateBestScore() {
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('bestScore', this.bestScore);
        }
    }

    actuate() {
        const tileContainer = document.getElementById('tile-container');
        const scoreContainer = document.getElementById('score');
        const bestScoreContainer = document.getElementById('best-score');
        const messageContainer = document.getElementById('game-message');

        // Clear tile container
        tileContainer.innerHTML = '';

        // Render tiles
        this.grid.forEach(row => {
            row.forEach(tile => {
                if (tile) {
                    const wrapper = document.createElement('div');
                    const inner = document.createElement('div');
                    const positionClass = `tile-position-${tile.x}-${tile.y}`;
                    const valueClass = `tile-${tile.value}`;

                    wrapper.className = `tile ${positionClass} ${valueClass}`;
                    if (tile.new) wrapper.classList.add('tile-new');
                    if (tile.merged) wrapper.classList.add('tile-merged');

                    inner.className = 'tile-inner';
                    inner.textContent = tile.value;

                    wrapper.appendChild(inner);
                    tileContainer.appendChild(wrapper);
                }
            });
        });

        // Update scores
        scoreContainer.textContent = this.score;
        this.updateBestScore();
        bestScoreContainer.textContent = this.bestScore;

        // Messages
        if (this.over) {
            messageContainer.classList.add('game-over');
            messageContainer.querySelector('p').textContent = 'Game over!';
        } else if (this.won && !this.keepPlaying) {
            messageContainer.classList.add('game-won');
            messageContainer.querySelector('p').textContent = 'You win!';
        } else {
            messageContainer.classList.remove('game-over', 'game-won');
        }
    }
}

// Input Handling
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();

    document.addEventListener('keydown', event => {
        const map = {
            'ArrowUp': 0, 'w': 0,
            'ArrowRight': 1, 'd': 1,
            'ArrowDown': 2, 's': 2,
            'ArrowLeft': 3, 'a': 3
        };

        if (map[event.key] !== undefined) {
            event.preventDefault();
            game.move(map[event.key]);
        }
    });

    document.getElementById('restart-button').addEventListener('click', () => {
        game.setup();
    });

    document.getElementById('retry-button').addEventListener('click', () => {
        game.setup();
    });

    document.getElementById('keep-playing-button').addEventListener('click', () => {
        game.keepPlaying = true;
        game.actuate();
    });

    // Touch Support
    let touchStartClientX, touchStartClientY;
    const gameContainer = document.querySelector('.game-container');

    gameContainer.addEventListener('touchstart', event => {
        if (event.touches.length > 1) return;
        touchStartClientX = event.touches[0].clientX;
        touchStartClientY = event.touches[0].clientY;
        event.preventDefault();
    });

    gameContainer.addEventListener('touchend', event => {
        if (event.touches.length > 0) return;

        const dx = event.changedTouches[0].clientX - touchStartClientX;
        const absDx = Math.abs(dx);
        const dy = event.changedTouches[0].clientY - touchStartClientY;
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) > 10) {
            // (right: 1, left: 3, up: 0, down: 2)
            const direction = absDx > absDy ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
            game.move(direction);
        }
    });
});
