// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Daily on-chain check-in for Base mini-app — zero fee, L2 gas only.
contract CheckIn {
    error EthNotAccepted();
    error AlreadyCheckedInToday();

    event CheckedIn(address indexed user, uint256 dayIndex, uint256 streak);

    mapping(address => uint256) public lastDayIndex;
    mapping(address => uint256) public streak;

    /// @dev Uses UTC day boundaries via block.timestamp / 1 days (Ethereum convention).
    function checkIn() external payable {
        if (msg.value != 0) revert EthNotAccepted();

        uint256 today = block.timestamp / 1 days;
        uint256 last = lastDayIndex[msg.sender];
        // Uninitialized last is 0; day 0 collides unless we ignore fresh accounts.
        if (last != 0 && last == today) revert AlreadyCheckedInToday();

        uint256 newStreak = 1;
        if (last != 0 && last == today - 1) {
            newStreak = streak[msg.sender] + 1;
        }

        streak[msg.sender] = newStreak;
        lastDayIndex[msg.sender] = today;
        emit CheckedIn(msg.sender, today, newStreak);
    }
}
