import React from 'react';

function BuzzOrder({ buzz_order }) {
  return (
    <div className="buzz-order">
      <h3>Buzz Order:</h3>
      <ol>
        {buzz_order.map((player, index) => (
          <li key={player.sid}>{player.name}</li>
        ))}
      </ol>
    </div>
  );
}

export default BuzzOrder;
