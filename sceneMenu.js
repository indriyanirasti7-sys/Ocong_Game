var sceneMenu = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function() {
        Phaser.Scene.call(this, { "key": "sceneMenu" });
    },
    preload() {
        this.load.image('bg_start', 'assets/images/bg_start.png');
        this.load.image('btn_play', 'assets/images/btn_play.png');
        this.load.image('title_game', 'assets/images/title_game.png');
        this.load.image('panel_skor', 'assets/images/panel_skor.png');
        this.load.audio('snd_ambience', 'assets/audio/ambience.mp3');
        this.load.audio('snd_touch', 'assets/audio/touch.mp3');
        this.load.audio('snd_transisi_menu', 'assets/audio/transisi_menu.mp3');
        this.load.spritesheet('sps_mummy', 'assets/sprite/mummy37x45.png', { frameHeight: 45, frameWidth: 37 });
    },
    create() {
        var btnClicked = false;

        // 1. Inisialisasi Posisi Responsif
        X_POSITION = { CENTER: game.canvas.width / 2 };
        Y_POSITION = { CENTER: game.canvas.height / 2 };

        // 2. Inisialisasi Suara
        this.snd_ambience = this.sound.add('snd_ambience');
        this.snd_touch = this.sound.add('snd_touch');
        this.snd_transisi = this.sound.add('snd_transisi_menu');
        this.snd_ambience.play({ loop: true, volume: 0.35 });

        // 3. Menambahkan Background
        this.add.image(X_POSITION.CENTER, Y_POSITION.CENTER, 'bg_start');

        // 4. Animasi Mumi
        if (!this.anims.exists('walk')) {
            this.anims.create({
                key: 'walk',
                frames: this.anims.generateFrameNumbers('sps_mummy', { start: 0, end: 17 }),
                frameRate: 16,
                repeat: -1
            });
        }
        this.mumi = this.add.sprite(X_POSITION.CENTER, Y_POSITION.CENTER + 150, 'sps_mummy').setScale(3).setDepth(20).play('walk');

        // 5. Panel Skor
        var panelSkor = this.add.image(X_POSITION.CENTER, 768 - 120, 'panel_skor').setDepth(10).setAlpha(0.8);
        let highScore = localStorage["highscore"] || 0;
        var lblSkor = this.add.text(panelSkor.x +25 , panelSkor.y , "High Score: " + highScore, {
            fontSize: '26px', fill: '#ff732e', align: 'center'
        }).setOrigin(0.5).setDepth(11);

        // 6. Judul Game
        this.titleGame = this.add.image(X_POSITION.CENTER, 200, 'title_game').setDepth(10);
        this.titleGame.y -= 384;
        this.tweens.add({ targets: this.titleGame, ease: 'Bounce.easeOut', duration: 750, delay: 250, y: 200 });

        // 7. Tombol Play
        var btnPlay = this.add.image(X_POSITION.CENTER, Y_POSITION.CENTER + 75, 'btn_play').setInteractive().setDepth(10);
        btnPlay.setScale(0);
        this.tweens.add({ targets: btnPlay, ease: 'Back', duration: 500, delay: 750, scaleX: 1, scaleY: 1 });

        // 8. Input Handler
        this.input.on('gameobjectover', (p, go) => { if (go === btnPlay) btnPlay.setTint(0x616161); });
        this.input.on('gameobjectout', (p, go) => { if (go === btnPlay) btnPlay.setTint(0xffffff); });
        this.input.on('gameobjectdown', (p, go) => { if (go === btnPlay) { btnPlay.setTint(0x616161); btnClicked = true; } });
        this.input.on('gameobjectup', (p, go) => {
            if (go === btnPlay && btnClicked) {
                this.snd_touch.play();
                this.snd_transisi.play();
                this.snd_ambience.stop();
                this.scene.start('scenePlay');
            }
        });
        this.input.on('pointerup', () => { btnClicked = false; });
    }
});