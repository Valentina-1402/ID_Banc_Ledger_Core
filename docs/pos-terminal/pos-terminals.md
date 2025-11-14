# POS TERMINALS

> Database design: [Database Relationship Diagram](https://dbdiagram.io/d/6580d10956d8064ca044a9cf)
![Db diagram](./db.png "Relationship diagram")

## SETTLEMENTS FLOW
The settlement consist of 3 phases
- Initialization
- Callback
- Settlement

### Initialization Phase
The initialization process involves creating POS settlement record(s) from the POS profile table. The POS Profile table contains the settlement preference (i.e the settlement frequency) of the POS. After creating the record, the settlement is then scheduled (using node_cron) to be executed at the scheduled time.

### Callback Phase
When the initialization phase is completed, then we wait for callbacks from payment processors. When a callback is received, the following procedure takes place:
1. Record the callback on the POS callback table
2. Create a corresponding POS transaction that belongs to the currently active settlement
> Note: The initial transaction status is PENDING
3. Credit / Debit corresponding POS terminal wallet. If there is no error during this step, then mark transaction as SUCCESSFUL otherwise mark as FAILED.

### Settlement
When the scheduled time interval is completed,

```js
FETCH(all pos settlements ready for execution):
    FOR-EACH settlement S:
        SET(S.is_current = false)

        CREATE(new settlement S2 for same pos profile)
        SET(S2.is_current = true)

        FETCH(all Successful pos transaction of S)
        FETCH(settlement account of S)

        FOR-EACH transaction Tx:
            FETCH(pos terminal wallet as terminal_wallet)

            var transfer_status = TRANSFER(Tx.amount FROM Pos.wallet TO Settlement.account)

            IF transfer_status = SUCCESS:
                should_be_retried = true
                SET(Tx.status = settled)
        
        IF NOT should_be_retried:
            SET(S.completed = true)

```