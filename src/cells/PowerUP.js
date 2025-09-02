const Cell = require( "./Cell" );

class PowerUP extends Cell
{
    /**
     * @param {World} world
     * @param {number} x
     * @param {number} y
     */
    constructor ( world, x, y )
    {
        const size = world.settings.powerupSize || 50;
        super( world, x, y, size, 0xFF0094 );

        this.powertimer = ( world.settings.powerupDurationSeconds || 20 ) * 1000; // ms
        this.power = Math.floor( Math.random() * 4 ) + 1; // 1..4
    }

    get type () { return 2; }
    get isSpiked () { return false; }
    get isAgitated () { return false; }
    get avoidWhenSpawning () { return true; }

    onSpawned ()
    {
        if ( typeof this.world.powerupCount === 'number' ) this.world.powerupCount++;
    }

    onRemoved ()
    {
        if ( typeof this.world.powerupCount === 'number' ) this.world.powerupCount--;
    }

    /**
     * Called when eaten by another cell
     * @param {Cell} c
     */
    whenEatenBy ( c )
    {
        const player = c.owner;
        const self = this;
        if ( !player ) return;

        // Speed boost
        if ( this.power === 1 )
        {
            player.doublespeed = true;
            if ( this.world && this.world.handle && typeof this.world.handle.logger !== 'undefined' )
                this.world.handle.logger.inform( `player ${ player.id } picked speed powerup` );
            if ( player.router && player.router.send ) this.world.worldChat && this.world.handle && this.world.handle.gamemode && this.world.handle.logger; // noop to quiet lint
            setTimeout( function ()
            {
                player.doublespeed = false;
            }, this.powertimer );
        }

        // Spawn minions
        else if ( this.power === 2 )
        {
            player.minionControl = true;
            for ( let i = 0; i < 5; i++ )
            {
                if ( this.world && this.world.handle && this.world.handle.bots && typeof this.world.handle.bots.addMinion === 'function' )
                    this.world.handle.bots.addMinion( player );
            }
            setTimeout( function ()
            {
                player.minionControl = false;
                player.miQ = 0;
            }, this.powertimer );
        }

        // Shoot virus ability
        else if ( this.power === 3 )
        {
            player.canShootVirus = true;
            setTimeout( function () { player.canShootVirus = false; }, 5000 );
        }

        // One popsplit virus
        else if ( this.power === 4 )
        {
            player.canShootPopsplitVirus = true;
        }

        else
        {

        }
    }
}

module.exports = PowerUP;
