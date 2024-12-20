// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TipJar {
    // Event emitted whenever someone leaves a tip
    event NewTip(
        address indexed from,
        uint256 timestamp,
        string name,
        string message,
        uint256 amount
    );

    struct Tip {
        address from;
        uint256 timestamp;
        string name;
        string message;
        uint256 amount;
    }

    Tip[] private tips;
    address payable public owner;

    constructor() {
        owner = payable(msg.sender);
    }

    function sendTip(string memory _name, string memory _message) public payable {
        require(msg.value > 0, "Tip must be greater than 0");

        tips.push(Tip(msg.sender, block.timestamp, _name, _message, msg.value));
        emit NewTip(msg.sender, block.timestamp, _name, _message, msg.value);
    }

    function getAllTips() public view returns (Tip[] memory) {
        return tips;
    }

    function withdrawTips() public {
        require(msg.sender == owner, "Only owner can withdraw");
        uint256 balance = address(this).balance;
        require(balance > 0, "No tips to withdraw");
        (bool success, ) = owner.call{value: balance}("");
        require(success, "Withdrawal failed");
    }
}
