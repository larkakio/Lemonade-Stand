// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract CheckInTest is Test {
    CheckIn internal c;
    address internal alice = address(0xA11CE);

    function setUp() public {
        c = new CheckIn();
        // Avoid day-index 0 collision with unset lastDayIndex (also 0).
        vm.warp(10 days);
    }

    function test_checkIn_firstTime_emitsAndSetsStreak() public {
        vm.startPrank(alice);
        vm.expectEmit(true, true, true, true);
        uint256 day = block.timestamp / 1 days;
        emit CheckIn.CheckedIn(alice, day, 1);
        c.checkIn();
        vm.stopPrank();

        assertEq(c.lastDayIndex(alice), day);
        assertEq(c.streak(alice), 1);
    }

    function test_checkIn_revertsWithEth() public {
        vm.deal(alice, 1 ether);
        vm.expectRevert(CheckIn.EthNotAccepted.selector);
        vm.prank(alice);
        c.checkIn{value: 1 wei}();
    }

    function test_checkIn_sameDayTwice_reverts() public {
        vm.startPrank(alice);
        c.checkIn();
        vm.expectRevert(CheckIn.AlreadyCheckedInToday.selector);
        c.checkIn();
        vm.stopPrank();
    }

    function test_checkIn_nextDay_incrementsStreak() public {
        vm.startPrank(alice);
        c.checkIn();
        vm.warp(block.timestamp + 1 days);
        c.checkIn();
        vm.stopPrank();

        assertEq(c.streak(alice), 2);
    }

    function test_checkIn_skipDay_resetsStreak() public {
        vm.startPrank(alice);
        c.checkIn();
        vm.warp(block.timestamp + 2 days);
        c.checkIn();
        vm.stopPrank();

        assertEq(c.streak(alice), 1);
    }
}
