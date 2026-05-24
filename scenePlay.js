var scenePlay = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function () {
        Phaser.Scene.call(this, { key: "scenePlay" });
    },

    preload: function () {

        // =========================
        // IMAGE
        // =========================
        this.load.image('chara', 'assets/images/chara.png');
        this.load.image('fg_loop_back', 'assets/images/fg_loop_back.png');
        this.load.image('fg_loop', 'assets/images/fg_loop.png');
        this.load.image('obstc', 'assets/images/obstc.png');
        this.load.image('panel_skor', 'assets/images/panel_skor.png');

        // =========================
        // AUDIO
        // =========================
        this.load.audio('dead', 'assets/audio/dead.mp3');

        this.load.audio('klik_1', 'assets/audio/klik_1.mp3');
        this.load.audio('klik_2', 'assets/audio/klik_2.mp3');
        this.load.audio('klik_3', 'assets/audio/klik_3.mp3');

        this.load.audio('touch', 'assets/audio/touch.mp3');
        this.load.audio('snd_transisi_menu', 'assets/audio/snd_transisi_menu.mp3');
        this.load.audio('snd_ambience', 'assets/audio/snd_ambience.mp3');
    },

    create: function () {

        // =========================
        // POSISI RESPONSIF
        // =========================
        X_POSITION = {
            LEFT: 0,
            CENTER: game.canvas.width / 2,
            RIGHT: game.canvas.width
        };

        Y_POSITION = {
            TOP: 0,
            CENTER: game.canvas.height / 2,
            BOTTOM: game.canvas.height
        };

        // =========================
        // SOUND
        // =========================
        this.snd_dead = this.sound.add('dead');

        this.snd_click = [
            this.sound.add('klik_1'),
            this.sound.add('klik_2'),
            this.sound.add('klik_3')
        ];

        for (let i = 0; i < this.snd_click.length; i++) {
            this.snd_click[i].setVolume(0.5);
        }

        // =========================
        // VARIABLE GAME
        // =========================
        this.timerHalangan = 0;
        this.halangan = [];
        this.background = [];
        this.isGameRunning = false;
        this.score = 0;

        // =========================
        // CHARACTER
        // =========================
        this.chara = this.add.image(130, Y_POSITION.CENTER, 'chara');

        this.chara.setDepth(3);
        this.chara.setScale(0);

        let myScene = this;

        this.tweens.add({
            delay: 250,
            targets: this.chara,
            ease: 'Back.Out',
            duration: 500,
            scaleX: 1,
            scaleY: 1,

            onComplete: function () {
                myScene.isGameRunning = true;
            }
        });

        // =========================
        // PANEL SCORE
        // =========================
        this.panel_score = this.add.image(
            X_POSITION.CENTER,
            60,
            'panel_skor'
        );

        this.panel_score.setOrigin(0.5);
        this.panel_score.setDepth(10);
        this.panel_score.setAlpha(0.8);

        this.label_score = this.add.text(
            this.panel_score.x + 25,
            this.panel_score.y,
            this.score,
            {
                fontSize: '30px',
                color: '#ff732e'
            }
        );

        this.label_score.setOrigin(0.5);
        this.label_score.setDepth(11);

        // =========================
        // GAME OVER FUNCTION
        // =========================
        this.gameOver = function () {

            let highScore = localStorage["highscore"] || 0;

            if (myScene.score > highScore) {
                localStorage["highscore"] = myScene.score;
            }

            myScene.scene.start("sceneMenu");
        };

        // =========================
        // INPUT
        // =========================
        this.input.on('pointerup', function () {

            if (!this.isGameRunning) return;

            this.snd_click[
                Math.floor(Math.random() * this.snd_click.length)
            ].play();

            if (this.charaTweens != null) {
                this.charaTweens.stop();
            }

            this.charaTweens = this.tweens.add({
                targets: this.chara,
                ease: 'Power1',
                duration: 750,
                y: this.chara.y - 150
            });

        }, this);

        // =========================
        // BACKGROUND LOOP
        // =========================
        let bg_x = game.canvas.width / 2;

        for (let i = 0; i < 2; i++) {

            let bg_awal = [];

            let BG = this.add.image(
                bg_x,
                Y_POSITION.CENTER,
                'fg_loop_back'
            );

            let FG = this.add.image(
                bg_x,
                Y_POSITION.CENTER,
                'fg_loop'
            );

            BG.setData('kecepatan', 2);

            FG.setData('kecepatan', 4);
            FG.setDepth(2);

            bg_awal.push(BG);
            bg_awal.push(FG);

            this.background.push(bg_awal);

            bg_x += 1366;
        }
    },

    update: function () {

        if (!this.isGameRunning) return;

        // =========================
        // GRAVITASI CHARACTER
        // =========================
        this.chara.y += 5;

        // =========================
        // BATAS ATAS & BAWAH
        // =========================
        if (this.chara.y > 690 || this.chara.y < 0) {

            this.deadAnimation();

            return;
        }

        // =========================
        // BACKGROUND LOOP
        // =========================
        for (let i = 0; i < this.background.length; i++) {

            for (let j = 0; j < this.background[i].length; j++) {

                this.background[i][j].x -=
                    this.background[i][j].getData('kecepatan');

                if (this.background[i][j].x <= -(1366 / 2)) {

                    let diff =
                        this.background[i][j].x + (1366 / 2);

                    this.background[i][j].x =
                        1366 + 1366 / 2 + diff;
                }
            }
        }

        // =========================
        // SPAWN HALANGAN
        // =========================
        if (this.timerHalangan <= 0) {

            let acak_y =
                Math.floor(Math.random() * 620) + 60;

            let halanganBaru = this.add.image(
                1500,
                acak_y,
                'obstc'
            );

            halanganBaru.setOrigin(0, 0);

            halanganBaru.setData("status_aktif", true);

            halanganBaru.setData(
                "kecepatan",
                Math.floor(Math.random() * 15) + 10
            );

            halanganBaru.setDepth(5);

            this.halangan.push(halanganBaru);

            this.timerHalangan =
                Math.floor(Math.random() * 50) + 10;
        }

        // =========================
        // GERAK HALANGAN
        // =========================
        for (let i = this.halangan.length - 1; i >= 0; i--) {

            this.halangan[i].x -=
                this.halangan[i].getData("kecepatan");

            if (this.halangan[i].x < -200) {

                this.halangan[i].destroy();

                this.halangan.splice(i, 1);
            }
        }

        // =========================
        // TIMER HALANGAN
        // =========================
        this.timerHalangan--;

        // =========================
        // SCORE
        // =========================
        for (let i = this.halangan.length - 1; i >= 0; i--) {

            if (
                this.chara.x > this.halangan[i].x + 50 &&
                this.halangan[i].getData("status_aktif")
            ) {

                this.halangan[i].setData(
                    "status_aktif",
                    false
                );

                this.score++;

                this.label_score.setText(this.score);
            }
        }

        // =========================
        // COLLISION
        // =========================
        for (let i = this.halangan.length - 1; i >= 0; i--) {

            if (
                this.chara.getBounds().contains(
                    this.halangan[i].x,
                    this.halangan[i].y
                )
            ) {

                this.halangan[i].setData(
                    "status_aktif",
                    false
                );

                this.deadAnimation();

                break;
            }
        }
    },

    // =========================
    // DEAD ANIMATION
    // =========================
    deadAnimation: function () {

        this.isGameRunning = false;

        this.snd_dead.play();

        if (this.charaTweens != null) {
            this.charaTweens.stop();
        }

        let myScene = this;

        this.charaTweens = this.tweens.add({
            targets: this.chara,
            ease: 'Elastic.easeOut',
            duration: 2000,
            alpha: 0,

            onComplete: myScene.gameOver
        });
    }
});