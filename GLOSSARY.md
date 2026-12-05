# Simple Calculator

A browser calculator for everyday arithmetic. It behaves like a pocket calculator: each operator is applied as soon as the next one is pressed, with no operator precedence.

## Language

**Display**:
The single line showing the current **Entry**, the **Accumulator** after an operator or equals, or `Error` in the **Error state**.
_Avoid_: Screen, output, readout

**Entry**:
The number the user is currently typing, digit by digit.
_Avoid_: Input, operand, current number

**Accumulator**:
The running result of the operations applied so far; the left-hand side of the next operation.
_Avoid_: Total, memory, result

**Pending operator**:
The operator the user has chosen but that has not been applied yet; it is applied to the **Accumulator** and the **Entry** when the next operator or equals is pressed.
_Avoid_: Current operation, queued operator

**Error state**:
The condition after an invalid operation such as division by zero, shown as `Error` on the **Display**; the next key press discards the **Accumulator** and **Pending operator** and starts a fresh **Entry**.
_Avoid_: Failure, exception
