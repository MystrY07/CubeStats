terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Retrieve EC2 Instance Connect IP addresses
data "aws_ip_ranges" "ec2_instance_connect" {
  services = ["EC2_INSTANCE_CONNECT"]
  regions  = [var.aws_region]
}

# Retrieve Ubuntu 24.04 image
data "aws_ssm_parameter" "ubuntu_ami" {
  name = "/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id"
}

# Configure security group
resource "aws_security_group" "server_sg" {
  name        = "cubestats-security-group"
  description = "Allow HTTP and EC2 Instance Connect"

  ingress {
    description = "HTTP traffic"
    from_port   = var.app_port
    to_port     = var.app_port
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "EC2 Instance Connect"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = data.aws_ip_ranges.ec2_instance_connect.cidr_blocks
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Provision EC2 instance
resource "aws_instance" "server" {
  ami           = data.aws_ssm_parameter.ubuntu_ami.value
  instance_type = var.instance_type

  associate_public_ip_address = true

  vpc_security_group_ids = [
    aws_security_group.server_sg.id
  ]

  # Execute startup configuration
  user_data = templatefile("${path.module}/user_data.tpl", {
    app_port = var.app_port
  })

  tags = {
    Name = var.instance_name
  }
}