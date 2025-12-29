// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificateRegistry {
    struct Certificate {
        string certificateId;
        string recipientName;
        string courseName;
        string issuerName;
        uint256 issueDate;
        string certificateHash;
        bool exists;
    }

    mapping(string => Certificate) public certificates;
    mapping(address => string[]) public issuerCertificates;
    
    address public owner;
    uint256 public totalCertificates;

    event CertificateIssued(
        string indexed certificateId,
        string recipientName,
        string courseName,
        string issuerName,
        uint256 issueDate,
        string certificateHash
    );

    event CertificateVerified(
        string indexed certificateId,
        bool isValid
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function issueCertificate(
        string memory _certificateId,
        string memory _recipientName,
        string memory _courseName,
        string memory _issuerName,
        uint256 _issueDate,
        string memory _certificateHash
    ) public {
        require(!certificates[_certificateId].exists, "Certificate ID already exists");
        
        certificates[_certificateId] = Certificate({
            certificateId: _certificateId,
            recipientName: _recipientName,
            courseName: _courseName,
            issuerName: _issuerName,
            issueDate: _issueDate,
            certificateHash: _certificateHash,
            exists: true
        });

        issuerCertificates[msg.sender].push(_certificateId);
        totalCertificates++;

        emit CertificateIssued(
            _certificateId,
            _recipientName,
            _courseName,
            _issuerName,
            _issueDate,
            _certificateHash
        );
    }

    function verifyCertificate(string memory _certificateId, string memory _certificateHash) 
        public 
        view 
        returns (bool) 
    {
        Certificate memory cert = certificates[_certificateId];
        
        if (!cert.exists) {
            return false;
        }

        bool isValid = keccak256(bytes(cert.certificateHash)) == keccak256(bytes(_certificateHash));
        
        return isValid;
    }

    function getCertificate(string memory _certificateId) 
        public 
        view 
        returns (
            string memory recipientName,
            string memory courseName,
            string memory issuerName,
            uint256 issueDate,
            string memory certificateHash,
            bool exists
        ) 
    {
        Certificate memory cert = certificates[_certificateId];
        return (
            cert.recipientName,
            cert.courseName,
            cert.issuerName,
            cert.issueDate,
            cert.certificateHash,
            cert.exists
        );
    }

    function getIssuerCertificates(address _issuer) 
        public 
        view 
        returns (string[] memory) 
    {
        return issuerCertificates[_issuer];
    }
}

